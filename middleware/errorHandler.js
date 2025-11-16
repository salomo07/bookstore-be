// middleware/errorHandler.js
const logError = require('../utils/logError');

module.exports = async (err, req, res, next) => {
  console.error(err);

  // simpan ke DB menggunakan helper
  await logError({
    message: err.message,
    stack: err.stack,
    route: req.originalUrl,
    method: req.method,
    user: req.user?._id || null,
    meta: {
      body: req.body,
      params: req.params,
      query: req.query
    }
  });

  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error'
  });
};
