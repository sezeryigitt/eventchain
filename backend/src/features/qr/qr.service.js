const QRCode = require("qrcode");
const Purchase = require("../purchases/purchase.model");

/**
 * Generate QR code for a purchase
 * @param {string} purchaseId - Purchase ID
 * @returns {Buffer} - QR code image buffer
 */
async function generateQRCode(purchaseId) {
  const purchase = await Purchase.findById(purchaseId).lean();

  if (!purchase) {
    throw { status: 404, error: "not_found" };
  }

  let payload = purchase.qr_code_data;
  if (!payload) {
    payload = JSON.stringify({
      ticket_id: purchase.ticket_id.toString(),
      buyer_address: purchase.buyer_address,
      transaction_hash: purchase.transaction_hash,
    });
    await Purchase.findByIdAndUpdate(purchaseId, { qr_code_data: payload });
  }

  const buf = await QRCode.toBuffer(payload, { type: "png" });
  return buf;
}

module.exports = {
  generateQRCode
};
