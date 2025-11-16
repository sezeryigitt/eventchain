const User = require("./user.model");
const { findOrCreateUser, transferPurchase } = require("./user.service");
const { toPublicId } = require("../../shared/utils/format");
const { isValidObjectId, isValidEthereumAddress } = require("../../shared/utils/validate");

/**
 * POST /api/users/connect
 * Connect wallet and create/update user
 */
async function connectWallet(req, res, next) {
  try {
    const { wallet_address } = req.body;
    
    console.log('🔌 Wallet connect request:', wallet_address);
    
    if (!wallet_address) {
      console.log('❌ Missing wallet_address');
      return res.status(400).json({ error: "wallet_address_required" });
    }

    // Validate Ethereum address format
    if (!isValidEthereumAddress(wallet_address)) {
      console.log('❌ Invalid wallet address format:', wallet_address);
      return res.status(400).json({ error: "invalid_wallet_address" });
    }

    const user = await findOrCreateUser(wallet_address);
    console.log('✅ User connected/created:', user.wallet_address);
    res.json(toPublicId(user));
  } catch (e) {
    console.error('❌ Error in connectWallet:', e);
    next(e);
  }
}

/**
 * GET /api/users
 * List all users
 */
async function listUsers(req, res, next) {
  try {
    const users = await User.find()
      .sort({ last_seen: -1 })
      .limit(100)
      .lean();

    const formatted = users.map(u => ({
      ...toPublicId(u),
      address: u.wallet_address,
      name: `${u.wallet_address.slice(0, 6)}...${u.wallet_address.slice(-4)}`
    }));
    
    res.json(formatted);
  } catch (e) {
    next(e);
  }
}

/**
 * POST /api/transfer
 * Transfer a purchase to another user
 */
async function transferTicket(req, res, next) {
  try {
    const { purchaseId, recipient, currentOwner } = req.body;

    console.log('🎁 Transfer ticket request:', { purchaseId, recipient, currentOwner });

    if (!purchaseId || !recipient) {
      return res.status(400).json({ error: "missing_parameters" });
    }

    // Validate ObjectId format
    if (!isValidObjectId(purchaseId)) {
      return res.status(400).json({ error: "invalid_purchase_id" });
    }

    // Validate Ethereum address format
    if (!isValidEthereumAddress(recipient)) {
      return res.status(400).json({ error: "invalid_recipient_address" });
    }

    // Check if recipient is a registered user
    const normalizedRecipient = recipient.toLowerCase().trim();
    const recipientUser = await User.findOne({ wallet_address: normalizedRecipient });
    
    if (!recipientUser) {
      console.log('❌ Recipient not registered:', normalizedRecipient);
      return res.status(400).json({ 
        error: "recipient_not_registered",
        message: "Recipient must be a registered user. They need to connect their wallet first."
      });
    }

    console.log('✅ Recipient is registered:', recipientUser.wallet_address);

    // Validate current owner if provided (for ownership verification)
    if (currentOwner && !isValidEthereumAddress(currentOwner)) {
      return res.status(400).json({ error: "invalid_owner_address" });
    }

    // Transfer purchase using service layer
    const purchase = await transferPurchase(purchaseId, recipient, currentOwner);

    console.log('✅ Transfer completed:', purchase._id);

    res.json({ 
      success: true, 
      message: "Transfer completed",
      purchase: toPublicId(purchase)
    });
  } catch (e) {
    console.error('❌ Error in transferTicket:', e);
    next(e);
  }
}

module.exports = {
  connectWallet,
  listUsers,
  transferTicket
};
