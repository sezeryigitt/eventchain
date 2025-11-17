const rateLimit = require("express-rate-limit");

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: { 
    error: "too_many_requests", 
    message: "Too many requests from this IP, please try again later." 
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Use standardized IP from X-Forwarded-For header (Render/proxy)
  standardizeIp: true,
});

const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per windowMs for write operations
  message: { 
    error: "too_many_requests", 
    message: "Too many requests from this IP, please try again later." 
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Use standardized IP from X-Forwarded-For header (Render/proxy)
  standardizeIp: true,
});

module.exports = { generalLimiter, strictLimiter };
