const express = require("express");
const router = express.Router();
const { listTickets, getEventTickets } = require("./ticket.controller");

router.get("/", listTickets);
router.get("/event/:id", getEventTickets);

module.exports = router;
