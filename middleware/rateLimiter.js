const rateLimit = require('express-rate-limit');

// Global limiter — berlaku untuk semua request
const globalLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "60000", 10),
  max: parseInt(process.env.RATE_LIMIT_MAX || "100", 10),
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) =>
    res.status(429).json({ error: "Too many requests" })
});

// Per-user limiter — berlaku setelah auth
const perUserLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "60000", 10),
  max: 60,

  // Use user ID if authenticated, else fallback to IP
  keyGenerator: (req) => {
    if (req.user && req.user._id) {
      return String(req.user._id);   // ensure string
    }
    return req.ip;
  },

  handler: (req, res) =>
    res.status(429).json({ error: "Too many requests" })
});

module.exports = { globalLimiter, perUserLimiter };
