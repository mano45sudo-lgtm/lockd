// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {Ownable2Step, Ownable} from "@openzeppelin/contracts/access/Ownable2Step.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title LockdEscrow
/// @notice Holds a client's deposit for one freelance job and releases it by fixed rules:
///         - approve            -> release to the freelancer's payee (minus the Lockd fee)
///         - 7 days of silence  -> anyone can trigger auto-release after delivery
///         - dispute            -> funds frozen until the arbiter splits them
/// @dev Users never hold keys: Lockd's server ("operator") sends transactions for them after
///      (simulated) UPI payment and in-app actions. What the operator CANNOT do:
///      send funds anywhere except the deal's fixed payee / payer / fee recipient, change a deal's
///      amount, payee or quote hash, release before delivery, or resolve disputes (arbiter only).
contract LockdEscrow is Ownable2Step, ReentrancyGuard {
    using SafeERC20 for IERC20;

    enum State {
        None,
        Created,
        Funded,
        Delivered,
        Released,
        AutoReleased,
        Disputed,
        Resolved
    }

    struct Deal {
        address payee; // where the freelancer's money goes on release
        address payer; // who funded; gets refunds from dispute resolution
        uint128 amount; // token base units (paise for MockINR)
        uint16 feeBps; // fee fixed at creation
        uint64 acceptedAt; // timestamp of the tamper-proof quote record
        uint64 deliveredAt;
        State state;
        bytes32 quoteHash; // sha256 of the accepted quote's canonical terms
    }

    uint64 public constant AUTO_RELEASE_AFTER = 7 days;
    uint16 public constant MAX_FEE_BPS = 1000; // 10% hard cap

    IERC20 public immutable token;
    address public operator;
    address public arbiter;
    address public feeRecipient;
    uint16 public feeBps;

    mapping(bytes32 => Deal) private _deals;

    event DealCreated(bytes32 indexed dealId, address indexed payee, uint256 amount, bytes32 quoteHash, uint16 feeBps);
    event DealFunded(bytes32 indexed dealId, address indexed payer, uint256 amount);
    event DealDelivered(bytes32 indexed dealId, uint64 deliveredAt);
    event DealReleased(bytes32 indexed dealId, uint256 toPayee, uint256 fee, bool automatic);
    event DealDisputed(bytes32 indexed dealId);
    event DisputeResolved(bytes32 indexed dealId, uint256 toPayee, uint256 toPayer, uint256 fee);
    event OperatorChanged(address operator);
    event ArbiterChanged(address arbiter);
    event FeeChanged(address recipient, uint16 feeBps);

    error NotOperator();
    error NotArbiter();
    error BadState(State current);
    error DealExists();
    error InvalidParams();
    error TooEarly(uint64 releasableAt);

    modifier onlyOperator() {
        if (msg.sender != operator) revert NotOperator();
        _;
    }

    constructor(IERC20 token_, address operator_, address arbiter_, address feeRecipient_, uint16 feeBps_)
        Ownable(msg.sender)
    {
        if (address(token_) == address(0) || operator_ == address(0) || arbiter_ == address(0)) revert InvalidParams();
        if (feeRecipient_ == address(0) || feeBps_ > MAX_FEE_BPS) revert InvalidParams();
        token = token_;
        operator = operator_;
        arbiter = arbiter_;
        feeRecipient = feeRecipient_;
        feeBps = feeBps_;
    }

    // ------------------------------------------------------------------ admin

    function setOperator(address operator_) external onlyOwner {
        if (operator_ == address(0)) revert InvalidParams();
        operator = operator_;
        emit OperatorChanged(operator_);
    }

    function setArbiter(address arbiter_) external onlyOwner {
        if (arbiter_ == address(0)) revert InvalidParams();
        arbiter = arbiter_;
        emit ArbiterChanged(arbiter_);
    }

    /// @notice Applies to deals created afterwards; existing deals keep their fee.
    function setFee(address recipient, uint16 bps) external onlyOwner {
        if (recipient == address(0) || bps > MAX_FEE_BPS) revert InvalidParams();
        feeRecipient = recipient;
        feeBps = bps;
        emit FeeChanged(recipient, bps);
    }

    // ------------------------------------------------------------------ deal lifecycle

    /// @notice Client accepted the quote: record its fingerprint on-chain with a timestamp.
    function createDeal(bytes32 dealId, address payee, uint128 amount, bytes32 quoteHash) external onlyOperator {
        if (payee == address(0) || amount == 0 || quoteHash == bytes32(0)) revert InvalidParams();
        if (_deals[dealId].state != State.None) revert DealExists();
        _deals[dealId] = Deal({
            payee: payee,
            payer: address(0),
            amount: amount,
            feeBps: feeBps,
            acceptedAt: uint64(block.timestamp),
            deliveredAt: 0,
            state: State.Created,
            quoteHash: quoteHash
        });
        emit DealCreated(dealId, payee, amount, quoteHash, feeBps);
    }

    /// @notice Locks the deal amount after the client's (simulated) UPI payment.
    ///         Pulls tokens from the operator, which becomes the refund address (refunds go back via UPI).
    function fund(bytes32 dealId) external onlyOperator nonReentrant {
        Deal storage d = _deals[dealId];
        if (d.state != State.Created) revert BadState(d.state);
        d.payer = msg.sender;
        d.state = State.Funded;
        token.safeTransferFrom(msg.sender, address(this), d.amount);
        emit DealFunded(dealId, msg.sender, d.amount);
    }

    /// @notice Freelancer delivered; starts the 7-day auto-release clock.
    function markDelivered(bytes32 dealId) external onlyOperator {
        Deal storage d = _deals[dealId];
        if (d.state != State.Funded) revert BadState(d.state);
        d.deliveredAt = uint64(block.timestamp);
        d.state = State.Delivered;
        emit DealDelivered(dealId, d.deliveredAt);
    }

    /// @notice Client approved the work.
    function approve(bytes32 dealId) external onlyOperator nonReentrant {
        Deal storage d = _deals[dealId];
        if (d.state != State.Delivered) revert BadState(d.state);
        d.state = State.Released;
        _payOut(dealId, d, false);
    }

    /// @notice Anyone may call once 7 days have passed since delivery with no approval or dispute.
    function autoRelease(bytes32 dealId) external nonReentrant {
        Deal storage d = _deals[dealId];
        if (d.state != State.Delivered) revert BadState(d.state);
        uint64 openAt = d.deliveredAt + AUTO_RELEASE_AFTER;
        if (block.timestamp < openAt) revert TooEarly(openAt);
        d.state = State.AutoReleased;
        _payOut(dealId, d, true);
    }

    /// @notice Either side raised a dispute (through Lockd). Freezes the funds.
    function raiseDispute(bytes32 dealId) external onlyOperator {
        Deal storage d = _deals[dealId];
        if (d.state != State.Funded && d.state != State.Delivered) revert BadState(d.state);
        d.state = State.Disputed;
        emit DealDisputed(dealId);
    }

    /// @notice Arbiter splits a disputed deal. Fee is charged only on the payee's share.
    ///         toPayee = 0 is a full refund; toPayee = amount is a full release.
    function resolveDispute(bytes32 dealId, uint128 toPayee) external nonReentrant {
        if (msg.sender != arbiter) revert NotArbiter();
        Deal storage d = _deals[dealId];
        if (d.state != State.Disputed) revert BadState(d.state);
        if (toPayee > d.amount) revert InvalidParams();
        d.state = State.Resolved;
        uint256 fee = (uint256(toPayee) * d.feeBps) / 10_000;
        uint256 toPayer = d.amount - toPayee;
        if (fee > 0) token.safeTransfer(feeRecipient, fee);
        if (toPayee - fee > 0) token.safeTransfer(d.payee, toPayee - fee);
        if (toPayer > 0) token.safeTransfer(d.payer, toPayer);
        emit DisputeResolved(dealId, toPayee - fee, toPayer, fee);
    }

    // ------------------------------------------------------------------ views

    function getDeal(bytes32 dealId) external view returns (Deal memory) {
        return _deals[dealId];
    }

    function releasableAt(bytes32 dealId) external view returns (uint64) {
        Deal storage d = _deals[dealId];
        return d.deliveredAt == 0 ? 0 : d.deliveredAt + AUTO_RELEASE_AFTER;
    }

    // ------------------------------------------------------------------ internal

    function _payOut(bytes32 dealId, Deal storage d, bool automatic) private {
        uint256 fee = (uint256(d.amount) * d.feeBps) / 10_000;
        uint256 toPayee = d.amount - fee;
        if (fee > 0) token.safeTransfer(feeRecipient, fee);
        token.safeTransfer(d.payee, toPayee);
        emit DealReleased(dealId, toPayee, fee, automatic);
    }
}
