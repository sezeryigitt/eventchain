// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script} from "forge-std/Script.sol";
import {console} from "forge-std/console.sol";
import {TicketDapp} from "../src/TicketDapp.sol";

contract SetupTickets is Script {
    function run() external {
        // Get the deployed contract address
        address contractAddress = vm.envAddress("CONTRACT_ADDRESS");
        
        // Get private key for signing transactions
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        
        // Connect to the deployed contract
        TicketDapp ticketDapp = TicketDapp(contractAddress);
        
        // Start broadcasting transactions
        vm.startBroadcast(deployerPrivateKey);
        
        // Setup a sample ticket (ID: 0x68f66869fffc09ec4bbb93c2)
        // MongoDB ID as uint256
        uint256 ticketId = 0x68f66869fffc09ec4bbb93c2;
        uint256 priceWei = 0.03 ether; // VIP ticket
        uint256 quantityTotal = 50;
        
        ticketDapp.setTicket(ticketId, priceWei, quantityTotal);
        
        vm.stopBroadcast();
        
        console.log("Ticket setup complete!");
        console.log("Ticket ID:", ticketId);
        console.log("Price:", priceWei);
        console.log("Quantity:", quantityTotal);
    }
}
