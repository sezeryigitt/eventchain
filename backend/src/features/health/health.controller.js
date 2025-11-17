const Event = require("../events/event.model");
const config = require("../../config/environment");

/**
 * GET /health
 * Database health check
 */
async function healthCheck(req, res, next) {
  try {
    await Event.findOne().limit(1);
    res.json({ ok: true, db: "up", type: "mongodb" });
  } catch (err) {
    res.status(500).json({ ok: false, error: "db_down" });
  }
}

/**
 * GET /api/health
 * API health check
 */
async function apiHealth(req, res) {
  res.json({ ok: true });
}

/**
 * GET /api/config
 * Get public configuration
 */
async function getConfig(req, res) {
  res.json({
    CONTRACT_ADDRESS: config.CONTRACT_ADDRESS || null,
  });
}

/**
 * GET /
 * Root endpoint
 */
async function root(req, res) {
  res.json({ name: "Ticket_Dapp API", database: "MongoDB" });
}

/**
 * GET /debug/events-count
 * Debug endpoint to count events
 */
async function debugEventsCount(req, res, next) {
  try {
    const count = await Event.countDocuments();
    const sample = await Event.findOne().lean();
    res.json({ 
      count, 
      sampleEvent: sample ? { 
        id: sample._id, 
        title: sample.title,
        city: sample.city,
        category: sample.category
      } : null 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = {
  healthCheck,
  apiHealth,
  getConfig,
  root,
  debugEventsCount
};
