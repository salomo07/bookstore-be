const rateLimit = require('express-rate-limit');


const globalLimiter = rateLimit({
windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000'),
max: parseInt(process.env.RATE_LIMIT_MAX || '100'),
standardHeaders: true,
legacyHeaders: false,
handler: (req, res) => {
res.status(429).json({ error: 'Too many requests' });
}
});


const perUserLimiter = rateLimit({
windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000'),
max: 60,
keyGenerator: (req) => req.user ? req.user.id : req.ip
});


module.exports = { globalLimiter, perUserLimiter };