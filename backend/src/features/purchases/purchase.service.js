const { ethers } = require("ethers");
const Ticket = require("../tickets/ticket.model");
const Purchase = require("./purchase.model");
const PurchaseLog = require("./purchase-log.model");
const config = require("../../config/environment");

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
 * Log purchase attempt
 * @param {Object} logData - Log data
 * @returns {Object} - Created log
 */
async function logPurchaseAttempt(logData) {
  try {
    console.log('📝 Creating purchase log:', {
      status: logData.status,
      buyer: logData.buyer_address?.slice(0, 10) + '...',
      ticket: logData.ticket_name,
      event: logData.event_title
    });
    const log = new PurchaseLog(logData);
    await log.save();
    console.log('✅ Purchase log saved:', log._id);
    return log;
  } catch (error) {
    console.error('❌ Failed to create purchase log:', error.message || error);
    return null;
  }
}

/**
 * Process complete purchase transaction
 * @param {Object} purchaseData - Complete purchase data
 * @param {Object} config - Configuration (RPC URL, contract address)
 * @param {Object} metadata - Request metadata (IP, user agent)
 * @returns {Object} - { ids, verified }
 */
async function processPurchase(purchaseData, config, metadata = {}) {
  const { ticket_id, buyer_address, transaction_hash, quantity } = purchaseData;
  const qty = Math.max(1, Math.min(5, Number(quantity || 1)));

  // Get ticket with event details
  const ticket = await Ticket.findById(ticket_id).populate('event_id');
  if (!ticket) {
    // Log failed attempt
    await logPurchaseAttempt({
      ticket_id,
      buyer_address: buyer_address.toLowerCase(),
      transaction_hash,
      quantity: qty,
      status: 'failed',
      error_code: 'ticket_not_found',
      error_message: 'Ticket not found',
      amount_eth: 0,
      platform_wallet: config.PLATFORM_WALLET_ADDRESS?.toLowerCase(),
      ...metadata
    });
    
    throw { status: 404, error: "ticket_not_found" };
  }
  
  // Prepare common log data
  const logData = {
    ticket_id,
    buyer_address: buyer_address.toLowerCase(),
    transaction_hash,
    quantity: qty,
    amount_eth: ticket.price_eth * qty,
    ticket_name: ticket.name,
    ticket_type: ticket.type,
    ticket_price_eth: ticket.price_eth,
    event_id: ticket.event_id?._id,
    event_title: ticket.event_id?.title,
    event_date: ticket.event_id?.date,
    event_venue: ticket.event_id?.venue,
    platform_wallet: config.PLATFORM_WALLET_ADDRESS?.toLowerCase(),
    ...metadata
  };

  // Check ticket limit
  const limitCheck = await checkTicketLimit(ticket_id, buyer_address, qty);
  if (!limitCheck.allowed) {
    // Log failed attempt
    await logPurchaseAttempt({
      ...logData,
      status: 'failed',
      error_code: 'max_tickets_per_wallet',
      error_message: `Already owns ${limitCheck.existingCount} tickets`
    });
    
    throw {
      status: 400,
      error: "max_tickets_per_wallet",
      message: `Purchase blocked: You already own ${limitCheck.existingCount} ticket(s) of this type. To prevent ticket scalping and ensure fair distribution, we limit purchases to ${limitCheck.maxAllowed} tickets per wallet address.`,
      already_purchased: limitCheck.existingCount,
    };
  }

  // Check availability
  if (!checkTicketAvailability(ticket, qty)) {
    // Log failed attempt
    await logPurchaseAttempt({
      ...logData,
      status: 'failed',
      error_code: 'sold_out',
      error_message: 'Ticket sold out'
    });
    
    throw { status: 400, error: "sold_out" };
  }

  // Verify blockchain transaction
  const verificationResult = await verifyBlockchainTransaction({
    transactionHash: transaction_hash,
    buyerAddress: buyer_address,
    contractAddress: config.PLATFORM_WALLET_ADDRESS,
    ticketPriceEth: ticket.price_eth,
    quantity: qty,
    rpcUrl: config.BLOCKCHAIN_RPC_URL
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

  // Log successful purchase
  await logPurchaseAttempt({
    ...logData,
    status: 'success',
    completed_date: new Date()
  });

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
  logPurchaseAttempt,
  processPurchase
};
