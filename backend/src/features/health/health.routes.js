const express = require("express");
const router = express.Router();
const { healthCheck, apiHealth, getConfig, root, debugEventsCount } = require("./health.controller");

// Root routes (not under /api)
router.get("/", root);
router.get("/health", healthCheck);
router.get("/debug/events-count", debugEventsCount);

// API routes
router.get("/api/health", apiHealth);
router.get("/api/config", getConfig);

module.exports = router;
