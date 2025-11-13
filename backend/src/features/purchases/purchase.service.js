const { ethers } = require("ethers");
const Ticket = require("../tickets/ticket.model");
const Purchase = require("./purchase.model");

/**
 * Check if buyer has reached the maximum ticket limit
 * @param {string} ticketId - Ticket ID
 * @param {string} buyerAddress - Buyer's wallet address
 * @param {number} quantity - Quantity to purchase
 * @returns {Object} - { allowed, existingCount }
 */
async function checkTicketLimit(ticketId, buyerAddress, quantity) {
  const MAX_TICKETS_PER_WALLET = 5;
  
  const existingPurchases = await Purchase.countDocuments({
    ticket_id: ticketId,
    buyer_address: buyerAddress.toLowerCase(),
  });

  const allowed = existingPurchases + quantity <= MAX_TICKETS_PER_WALLET;

  return {
    allowed,
    existingCount: existingPurchases,
    maxAllowed: MAX_TICKETS_PER_WALLET
  };
}

/**
 * Check if ticket has enough quantity available
 * @param {Object} ticket - Ticket document
 * @param {number} quantity - Quantity to purchase
 * @returns {boolean} - True if available
 */
function checkTicketAvailability(ticket, quantity) {
  const quantitySold = Number(ticket.quantity_sold || 0);
  const quantityTotal = Number(ticket.quantity_total || 0);
  
  return quantitySold + quantity <= quantityTotal;
}

/**
 * Verify transaction on blockchain
 * @param {Object} params - Verification parameters
 * @returns {Object} - { verified, error }
 */
async function verifyBlockchainTransaction(params) {
  const {
    transactionHash,
    buyerAddress,
    contractAddress,
    ticketPriceEth,
    quantity,
    rpcUrl
  } = params;

  if (!rpcUrl || !contractAddress) {
    console.warn("Sepolia env missing, skipping on-chain verification");
    return { verified: false, error: null };
  }

  try {
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const tx = await provider.getTransaction(transactionHash);
    
    if (!tx) {
      throw new Error("tx_not_found");
    }

    const from = ethers.getAddress(tx.from);
    const to = tx.to ? ethers.getAddress(tx.to) : "";
    const expectedTo = ethers.getAddress(contractAddress);
    
    const unitWei = ethers.parseEther(String(ticketPriceEth || 0));
    const expectedValue = unitWei * BigInt(quantity);

    if (from.toLowerCase() !== buyerAddress.toLowerCase()) {
      throw new Error("from_mismatch");
    }
    
    if (to.toLowerCase() !== expectedTo.toLowerCase()) {
      throw new Error("to_mismatch");
    }
    
    if (tx.value !== expectedValue) {
      throw new Error("value_mismatch");
    }

    return { verified: true, error: null };
  } catch (error) {
    console.warn("on-chain verification failed:", error.message || error);
    return { verified: false, error: error.message || "verification_failed" };
  }
}

/**
 * Create purchase records
 * @param {Object} params - Purchase parameters
 * @returns {Array} - Array of purchase IDs
 */
async function createPurchaseRecords(params) {
  const {
    ticketId,
    buyerAddress,
    transactionHash,
    quantity,
    verified
  } = params;

  const payload = JSON.stringify({
    ticket_id: ticketId,
    buyer_address: buyerAddress,
    transaction_hash: transactionHash,
    quantity,
  });

  const purchaseIds = [];

  for (let i = 0; i < quantity; i++) {
    const purchase = new Purchase({
      ticket_id: ticketId,
      buyer_address: buyerAddress.toLowerCase(),
      transaction_hash: transactionHash,
      verified: !!verified,
      qr_code_data: payload,
    });
    
    await purchase.save();
    purchaseIds.push(purchase._id.toString());
  }

  return purchaseIds;
}

/**
 * Update ticket sold quantity
 * @param {string} ticketId - Ticket ID
 * @param {number} quantity - Quantity sold
 */
async function updateTicketQuantity(ticketId, quantity) {
  await Ticket.findByIdAndUpdate(ticketId, {
    $inc: { quantity_sold: quantity },
  });
}

/**
 * Process complete purchase transaction
 * @param {Object} purchaseData - Complete purchase data
 * @param {Object} config - Configuration (RPC URL, contract address)
 * @returns {Object} - { ids, verified }
 */
async function processPurchase(purchaseData, config) {
  const { ticket_id, buyer_address, transaction_hash, quantity } = purchaseData;
  const qty = Math.max(1, Math.min(5, Number(quantity || 1)));

  // Get ticket
  const ticket = await Ticket.findById(ticket_id);
  if (!ticket) {
    throw { status: 404, error: "ticket_not_found" };
  }

  // Check ticket limit
  const limitCheck = await checkTicketLimit(ticket_id, buyer_address, qty);
  if (!limitCheck.allowed) {
    throw {
      status: 400,
      error: "max_tickets_per_wallet",
      message: `Purchase blocked: You already own ${limitCheck.existingCount} ticket(s) of this type. To prevent ticket scalping and ensure fair distribution, we limit purchases to ${limitCheck.maxAllowed} tickets per wallet address.`,
      already_purchased: limitCheck.existingCount,
    };
  }

  // Check availability
  if (!checkTicketAvailability(ticket, qty)) {
    throw { status: 400, error: "sold_out" };
  }

  // Verify blockchain transaction
  const verificationResult = await verifyBlockchainTransaction({
    transactionHash: transaction_hash,
    buyerAddress: buyer_address,
    contractAddress: config.contractAddress,
    ticketPriceEth: ticket.price_eth,
    quantity: qty,
    rpcUrl: config.rpcUrl
  });

  // Create purchase records
  const purchaseIds = await createPurchaseRecords({
    ticketId: ticket_id,
    buyerAddress: buyer_address,
    transactionHash: transaction_hash,
    quantity: qty,
    verified: verificationResult.verified
  });

  // Update ticket quantity
  await updateTicketQuantity(ticket_id, qty);

  return {
    ids: purchaseIds,
    verified: verificationResult.verified
  };
}

module.exports = {
  checkTicketLimit,
  checkTicketAvailability,
  verifyBlockchainTransaction,
  createPurchaseRecords,
  updateTicketQuantity,
  processPurchase
};
