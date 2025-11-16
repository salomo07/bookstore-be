const jwt = require('jsonwebtoken');
const User = require('../models/User'); // ini function, bukan model langsung

module.exports = async function (req, res, next) {
  try {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Bearer '))
      return res.status(401).json({ error: 'Unauthorized' });

    const token = auth.split(' ')[1];
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // ====== DYNAMIC MODEL CALL ======
    const UserModel = User();  
    const user = await UserModel.findById(payload.userId);
    // =================================

    if (!user)
      return res.status(401).json({ error: 'User not found' });

    if (!user.sessionId || user.sessionId !== payload.sessionId) {
      return res.status(401).json({
        error: 'Session invalid (another device logged in)'
      });
    }

    req.user = user;
    next();

  } catch (err) {
    return res.status(401).json({
      error: 'Invalid token',
      details: err.message
    });
  }
};
