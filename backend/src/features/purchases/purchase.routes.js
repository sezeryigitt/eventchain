const express = require("express");
const router = express.Router();
const { listPurchases, createPurchase } = require("./purchase.controller");
const { strictLimiter } = require("../../middleware/rateLimiter");

router.get("/", listPurchases);
router.post("/", strictLimiter, createPurchase);

module.exports = router;
