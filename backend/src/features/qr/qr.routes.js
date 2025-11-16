const express = require("express");
const router = express.Router();
const { getQRCode } = require("./qr.controller");

router.get("/:id/qr", getQRCode);

module.exports = router;
