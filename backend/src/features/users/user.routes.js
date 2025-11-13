const express = require("express");
const router = express.Router();
const { connectWallet, listUsers, transferTicket } = require("./user.controller");
const { strictLimiter } = require("../../middleware/rateLimiter");

router.post("/connect", strictLimiter, connectWallet);
router.get("/", listUsers);
router.post("/transfer", strictLimiter, transferTicket);

module.exports = router;
