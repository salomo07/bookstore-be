// utils/logError.js
const ErrorLogModel = require('../models/ErrorLog'); // ← function, bukan model langsung

/**
 * logError
 * @param {Object} options
 *   - message: string
 *   - stack: string
 *   - route: string
 *   - method: string
 *   - user: ObjectId (optional)
 *   - meta: object (optional)
 */
async function logError({ message, stack, route, method, user = null, meta = {} }) {
  try {
    const ErrorLog = ErrorLogModel(); // panggil function untuk dapat model

    await ErrorLog.create({
      message,
      stack,
      route,
      method,
      user,
      meta
    });

  } catch (err) {
    console.error('Failed to save error log', err);
  }
}

module.exports = logError;
