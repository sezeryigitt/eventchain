// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title TicketDapp
 * @author EventChain Team
 * @notice A decentralized application for managing and selling event tickets
 * @dev Implements ticket creation, purchasing, and inventory management on the blockchain
 */
contract TicketDapp {
    /**
     * @notice Represents a ticket type with pricing and inventory information
     * @dev Stores ticket metadata including price, total quantity, and sold quantity
     */
    struct Ticket {
        /// @notice The price of one ticket in wei
        uint256 priceWei;
        /// @notice The total number of tickets available for this ticket type
        uint256 quantityTotal;
        /// @notice The number of tickets already sold
        uint256 quantitySold;
    }

    /// @notice The address of the contract owner who can create and manage tickets
    /// @dev Only this address can call functions with the onlyOwner modifier
    address public owner;

    /// @notice Maps ticket IDs to their corresponding Ticket struct
    /// @dev Public mapping automatically generates a getter function for ticket lookup
    mapping(uint256 => Ticket) public tickets;

    /**
     * @notice Emitted when a ticket purchase is completed
     * @param id The unique identifier of the ticket type purchased
     * @param buyer The address of the buyer
     * @param value The total amount paid in wei
     * @param timestamp The block timestamp when the purchase occurred
     */
    event TicketPurchased(
        uint256 indexed id,
        address indexed buyer,
        uint256 value,
        uint256 timestamp
    );

    /**
     * @notice Restricts function access to the contract owner only
     * @dev Reverts if the caller is not the owner address
     */
    modifier onlyOwner() {
        require(msg.sender == owner, "not owner");
        _;
    }

    /**
     * @notice Initializes the contract and sets the deployer as the owner
     * @dev Sets msg.sender as the contract owner during deployment
     */
    constructor() {
        owner = msg.sender;
    }

    /**
     * @notice Creates or updates a ticket type with specified price and quantity
     * @dev Only callable by the contract owner. Requires quantity to be greater than zero
     * @param id The unique identifier for this ticket type
     * @param priceWei The price of one ticket in wei
     * @param quantityTotal The total number of tickets available for sale
     */
    function setTicket(
        uint256 id,
        uint256 priceWei,
        uint256 quantityTotal
    ) external onlyOwner {
        require(quantityTotal > 0, "qty>0");
        tickets[id].priceWei = priceWei;
        tickets[id].quantityTotal = quantityTotal;
    }

    /**
     * @notice Purchases a single ticket of the specified type
     * @dev Validates ticket existence, exact payment, and availability before processing
     * @param id The unique identifier of the ticket type to purchase
     */
    function buy(uint256 id) external payable {
        Ticket storage t = tickets[id];

        require(t.priceWei > 0, "not set");
        require(msg.value == t.priceWei, "bad value");
        require(t.quantitySold < t.quantityTotal, "sold out");

        unchecked {
            t.quantitySold += 1;
        }

        emit TicketPurchased(id, msg.sender, msg.value, block.timestamp);
    }

    /**
     * @notice Purchases multiple tickets of the specified type in a single transaction
     * @dev Limited to 5 tickets per transaction. Validates total payment and availability
     * @param id The unique identifier of the ticket type to purchase
     * @param quantity The number of tickets to purchase (must be between 1 and 5)
     */
    function buyMany(uint256 id, uint256 quantity) external payable {
        require(quantity > 0 && quantity <= 5, "bad qty");

        Ticket storage t = tickets[id];
        require(t.priceWei > 0, "not set");

        uint256 total = t.priceWei * quantity;
        require(msg.value == total, "bad value");
        require(t.quantitySold + quantity <= t.quantityTotal, "sold out");

        unchecked {
            t.quantitySold += quantity;
        }

        emit TicketPurchased(id, msg.sender, msg.value, block.timestamp);
    }
}
