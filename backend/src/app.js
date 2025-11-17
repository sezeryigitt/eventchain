const express = require("express");
const cors = require("cors");
const corsOptions = require("./config/cors");
const { generalLimiter } = require("./middleware/rateLimiter");
const errorHandler = require("./middleware/errorHandler");
const apiRoutes = require("./routes");
const healthRoutes = require("./features/health/health.routes");
const config = require("./config/environment");

const app = express();

// Trust proxy - Required for Render/Heroku to get real client IPs
app.set('trust proxy', 1);

// CORS
app.use(cors(corsOptions));

// Body parser
app.use(express.json());

// Rate limiting for API routes
app.use("/api/", generalLimiter);

// Health and root routes (not under /api)
app.use(healthRoutes);

// API routes
app.use("/api", apiRoutes);

// Global error handler (must be last)
app.use(errorHandler);

module.exports = app;
