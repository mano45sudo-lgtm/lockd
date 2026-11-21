// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/// @title QuoteLockEscrow (Phase 0 skeleton)
/// @notice Holds a client's deposit for a freelance job and releases it by fixed rules:
///         approve -> release, 7 days of silence after delivery -> auto-release, dispute -> freeze.
/// @dev Function bodies are filled in Phase 2. The interface below is the contract the web app codes against.
contract QuoteLockEscrow {
    enum State { None, Created, Funded, Delivered, Released, AutoReleased, Disputed, Resolved, Refunded }

    struct Deal {
        address freelancer;
        address payer;          // relayer/client wallet that funded the deal
        uint256 amount;         // in token base units (paise for MockINR)
        bytes32 quoteHash;      // sha256 fingerprint of the accepted quote terms
        uint64 acceptedAt;      // timestamp of the tamper-proof quote record
        uint64 deliveredAt;
        State state;
    }

    uint64 public constant AUTO_RELEASE_AFTER = 7 days;

    IERC20 public immutable token;
    address public immutable arbiter; // appointed reviewer for the demo

    mapping(bytes32 => Deal) public deals; // dealId => Deal

    event DealCreated(bytes32 indexed dealId, address indexed freelancer, uint256 amount, bytes32 quoteHash);
    event DealFunded(bytes32 indexed dealId, address indexed payer, uint256 amount);
    event DealDelivered(bytes32 indexed dealId, uint64 deliveredAt);
    event DealReleased(bytes32 indexed dealId, bool auto_);
    event DealDisputed(bytes32 indexed dealId, address indexed by);
    event DisputeResolved(bytes32 indexed dealId, uint256 toFreelancer, uint256 toPayer);

    error NotImplemented();

    constructor(IERC20 token_, address arbiter_) {
        token = token_;
        arbiter = arbiter_;
    }

    function createDeal(bytes32, address, uint256, bytes32) external pure { revert NotImplemented(); }
    function fund(bytes32) external pure { revert NotImplemented(); }
    function markDelivered(bytes32) external pure { revert NotImplemented(); }
    function approve(bytes32) external pure { revert NotImplemented(); }
    function autoRelease(bytes32) external pure { revert NotImplemented(); }
    function raiseDispute(bytes32) external pure { revert NotImplemented(); }
    function resolveDispute(bytes32, uint256) external pure { revert NotImplemented(); }
}
