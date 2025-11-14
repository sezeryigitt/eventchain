// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title Ticket
 * @author EventChain Team
 * @notice A simple ticket contract with a name property
 * @dev This is a minimal implementation, likely used for testing or as a placeholder
 */
contract Ticket {
    /// @notice The name of the ticket contract
    /// @dev This is a public state variable, automatically generating a getter function
    string public name = "Ticket";
}
