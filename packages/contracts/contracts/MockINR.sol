// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @notice Demo-only rupee token (2 decimals = paise). Stands in for "UPI converted to on-chain value".
/// The backend mints it after a simulated UPI payment. Replace with a real stablecoin / on-ramp later.
contract MockINR is ERC20, Ownable {
    constructor() ERC20("Mock INR", "mINR") Ownable(msg.sender) {}

    function decimals() public pure override returns (uint8) {
        return 2;
    }

    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
}
