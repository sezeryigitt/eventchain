const User = require("./user.model");
const Purchase = require("../purchases/purchase.model");

/**
 * Find or create user by wallet address
 * @param {string} walletAddress - User's wallet address
 * @returns {Object} - User document
 */
async function findOrCreateUser(walletAddress) {
  const normalizedAddress = walletAddress.toLowerCase().trim();
  
  let user = await User.findOne({ wallet_address: normalizedAddress });

  if (user) {
    user.last_seen = new Date();
    await user.save();
  } else {
    user = await User.create({
      wallet_address: normalizedAddress,
      created_at: new Date(),
      last_seen: new Date()
    });
  }

  return user;
}

/**
 * Update user's last seen timestamp
 * @param {string} walletAddress - User's wallet address
 */
async function updateUserLastSeen(walletAddress) {
  const normalizedAddress = walletAddress.toLowerCase().trim();
  
  await User.findOneAndUpdate(
    { wallet_address: normalizedAddress },
    { last_seen: new Date() }
  );
}

/**
 * Verify purchase ownership
 * @param {string} purchaseId - Purchase ID
 * @param {string} ownerAddress - Expected owner's address
 * @returns {Object} - { isOwner, purchase }
 */
async function verifyPurchaseOwnership(purchaseId, ownerAddress) {
  const purchase = await Purchase.findById(purchaseId);
  
  if (!purchase) {
    return { isOwner: false, purchase: null };
  }

  const normalizedOwner = ownerAddress.toLowerCase().trim();
  const isOwner = purchase.buyer_address === normalizedOwner;

  return { isOwner, purchase };
}

/**
 * Transfer purchase to a new owner
 * @param {string} purchaseId - Purchase ID
 * @param {string} recipientAddress - New owner's address
 * @param {string} currentOwnerAddress - Current owner's address (optional for verification)
 * @returns {Object} - Updated purchase document
 */
async function transferPurchase(purchaseId, recipientAddress, currentOwnerAddress = null) {
  const purchase = await Purchase.findById(purchaseId);
  
  if (!purchase) {
    throw { status: 404, error: "purchase_not_found" };
  }

  // Verify ownership if currentOwner is provided
  if (currentOwnerAddress) {
    const { isOwner } = await verifyPurchaseOwnership(purchaseId, currentOwnerAddress);
    if (!isOwner) {
      throw { status: 403, error: "not_purchase_owner" };
    }
  }

  const normalizedRecipient = recipientAddress.toLowerCase().trim();

  // Update purchase
  purchase.buyer_address = normalizedRecipient;
  await purchase.save();

  // Ensure recipient has a user account
  await findOrCreateUser(normalizedRecipient);

  return purchase;
}

/**
 * Get user statistics
 * @param {string} walletAddress - User's wallet address
 * @returns {Object} - User statistics
 */
async function getUserStats(walletAddress) {
  const normalizedAddress = walletAddress.toLowerCase().trim();
  
  const purchaseCount = await Purchase.countDocuments({
    buyer_address: normalizedAddress
  });

  const user = await User.findOne({ wallet_address: normalizedAddress });

  return {
    wallet_address: normalizedAddress,
    purchase_count: purchaseCount,
    created_at: user?.created_at,
    last_seen: user?.last_seen
  };
}

module.exports = {
  findOrCreateUser,
  updateUserLastSeen,
  verifyPurchaseOwnership,
  transferPurchase,
  getUserStats
};
