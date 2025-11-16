const express = require("express");
const router = express.Router();
const {
  listEvents,
  getEventById,
  getCities,
  getCategories,
  getSubcategories,
  testState
} = require("./event.controller");
const { getEventTickets } = require("../tickets/ticket.controller");

// Event routes
router.get("/", listEvents);
// Tickets for a given event (alias for /api/tickets/event/:id)
router.get("/:id/tickets", getEventTickets);
router.get("/:id", getEventById);

// Helper routes
router.get("/lookup/cities", getCities);
router.get("/lookup/categories", getCategories);
router.get("/lookup/subcategories", getSubcategories);

// Test route (development)
router.get("/test/state", testState);

module.exports = router;
