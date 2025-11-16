const express = require("express");
const router = express.Router();
const { healthCheck, apiHealth, getConfig, root } = require("./health.controller");

// Root routes (not under /api)
router.get("/", root);
router.get("/health", healthCheck);

// API routes
router.get("/api/health", apiHealth);
router.get("/api/config", getConfig);

module.exports = router;
