const Purchase = require("./purchase.model");
const { processPurchase } = require("./purchase.service");
const { toPublicId } = require("../../shared/utils/format");
const {
  isValidObjectId,
  isValidEthereumAddress,
  isValidTransactionHash,
  isValidNumber
} = require("../../shared/utils/validate");
const config = require("../../config/environment");

/**
 * GET /api/purchases
 * List purchases (optionally filtered by buyer address)
 */
async function listPurchases(req, res, next) {
  try {
    const buyer = (req.query.buyer || "").trim();

    // Validate buyer address format if provided
    if (buyer && !isValidEthereumAddress(buyer)) {
      return res.status(400).json({ error: "invalid_buyer_address" });
    }

    const query = buyer ? { buyer_address: buyer.toLowerCase() } : {};

    const purchases = await Purchase.find(query)
      .populate({
        path: "ticket_id",
        populate: { path: "event_id" },
      })
      .sort({ purchase_date: -1 })
      .lean();

    const formattedPurchases = purchases.map((purchase) => {
      const base = toPublicId(purchase);
      return {
        ...base,
        ticket_id: purchase.ticket_id?._id?.toString() || purchase.ticket_id,
        ticket_name: purchase.ticket_id?.name,
        ticket_description: purchase.ticket_id?.description,
        price_eth: purchase.ticket_id?.price_eth,
        event_id: purchase.ticket_id?.event_id?._id?.toString(),
        event_title: purchase.ticket_id?.event_id?.title,
        event_date: purchase.ticket_id?.event_id?.date,
        event_venue: purchase.ticket_id?.event_id?.venue,
        event_image_url: purchase.ticket_id?.event_id?.ticket_image_url,
      };
    });

    res.json(formattedPurchases);
  } catch (e) {
    next(e);
  }
}

/**
 * POST /api/purchases
 * Create a new purchase
 */
async function createPurchase(req, res, next) {
  try {
    const { ticket_id, buyer_address, transaction_hash, quantity } =
      req.body || {};

    // Validate required fields
    if (!ticket_id || !buyer_address || !transaction_hash) {
      return res.status(400).json({ error: "missing_fields" });
    }

    // Validate ObjectId format
    if (!isValidObjectId(ticket_id)) {
      return res.status(400).json({ error: "invalid_ticket_id" });
    }

    // Validate Ethereum address format
    if (!isValidEthereumAddress(buyer_address)) {
      return res.status(400).json({ error: "invalid_buyer_address" });
    }

    // Validate transaction hash format
    if (!isValidTransactionHash(transaction_hash)) {
      return res.status(400).json({ error: "invalid_transaction_hash" });
    }

    // Validate quantity
    if (quantity && !isValidNumber(quantity, { min: 1, max: 5 })) {
      return res.status(400).json({ error: "invalid_quantity" });
    }

    // Extract metadata
    const metadata = {
      ip_address: req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress,
      user_agent: req.headers['user-agent']
    };

    // Process purchase using service layer
    const result = await processPurchase(
      { ticket_id, buyer_address, transaction_hash, quantity },
      { 
        rpcUrl: config.BLOCKCHAIN_RPC_URL, 
        contractAddress: config.CONTRACT_ADDRESS 
      },
      metadata
    );

    res.status(201).json(result);
  } catch (e) {
    next(e);
  }
}

module.exports = {
  listPurchases,
  createPurchase
};
