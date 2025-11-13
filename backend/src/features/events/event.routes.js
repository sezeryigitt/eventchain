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

// Event routes
router.get("/", listEvents);
router.get("/:id", getEventById);

// Helper routes
router.get("/lookup/cities", getCities);
router.get("/lookup/categories", getCategories);
router.get("/lookup/subcategories", getSubcategories);

// Test route (development)
router.get("/test/state", testState);

module.exports = router;
