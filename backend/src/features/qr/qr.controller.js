const { generateQRCode } = require("./qr.service");
const { isValidObjectId } = require("../../shared/utils/validate");

/**
 * GET /api/purchases/:id/qr
 * Generate QR code for a purchase
 */
async function getQRCode(req, res, next) {
  try {
    const id = req.params.id;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: "invalid_purchase_id" });
    }

    const buf = await generateQRCode(id);
    res.setHeader("Content-Type", "image/png");
    return res.send(buf);
  } catch (e) {
    next(e);
  }
}

module.exports = {
  getQRCode
};
