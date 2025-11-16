// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script} from "forge-std/Script.sol";
import {TicketDapp} from "../src/TicketDapp.sol";

contract DeployScript is Script {
    function run() external returns (TicketDapp) {
        string memory pkString = vm.envString("PRIVATE_KEY");
        uint256 deployerPrivateKey = vm.parseUint(pkString);
        
        vm.startBroadcast(deployerPrivateKey);
        TicketDapp ticketDapp = new TicketDapp();
        vm.stopBroadcast();
        
        return ticketDapp;
    }
}

