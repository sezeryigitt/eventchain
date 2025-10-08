// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract TicketDapp {
    address public owner;

    struct Ticket {
        uint256 priceWei;
        uint256 quantityTotal;
        uint256 quantitySold;
    }

    mapping(uint256 => Ticket) public tickets;

    event TicketPurchased(uint256 indexed id, address indexed buyer, uint256 value, uint256 timestamp);

    modifier onlyOwner() {
        require(msg.sender == owner, "not owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function setTicket(uint256 id, uint256 priceWei, uint256 quantityTotal) external onlyOwner {
        require(quantityTotal > 0, "qty>0");
        tickets[id].priceWei = priceWei;
        tickets[id].quantityTotal = quantityTotal;
    }

    function buy(uint256 id) external payable {
        Ticket storage t = tickets[id];
        require(t.priceWei > 0, "not set");
        require(msg.value == t.priceWei, "bad value");
        require(t.quantitySold < t.quantityTotal, "sold out");
        unchecked { t.quantitySold += 1; }
        emit TicketPurchased(id, msg.sender, msg.value, block.timestamp);
    }

    function buyMany(uint256 id, uint256 quantity) external payable {
        require(quantity > 0 && quantity <= 5, "bad qty");
        Ticket storage t = tickets[id];
        require(t.priceWei > 0, "not set");
        uint256 total = t.priceWei * quantity;
        require(msg.value == total, "bad value");
        require(t.quantitySold + quantity <= t.quantityTotal, "sold out");
        unchecked { t.quantitySold += quantity; }
        emit TicketPurchased(id, msg.sender, msg.value, block.timestamp);
    }
}
