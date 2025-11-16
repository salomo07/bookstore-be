// controllers/authController.js
const getUserModel = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const JWT_EXP = process.env.JWT_EXPIRY || '1h';

/**
 * REGISTER USER
 * Default role = "customer"
 */
exports.register = async (req, res, next) => {
  try {
    const User = getUserModel();
    const { email, password, role } = req.body;

    if (!email || !password)
      return res.status(400).json({ success: false, error: 'email & password required' });

    if (role && !['customer', 'admin'].includes(role))
      return res.status(400).json({ success: false, error: 'Invalid role' });

    const exists = await User.findOne({ email });
    if (exists)
      return res.status(400).json({ success: false, error: 'Email already registered' });

    const hash = await bcrypt.hash(password, 12);

    const newUser = await User.create({
      email,
      passwordHash: hash,
      role: role || 'customer',
      sessionId: null
    });

    return res.status(201).json({
      success: true,
      data: {
        id: newUser._id,
        email: newUser.email,
        role: newUser.role
      }
    });

  } catch (err) {
    next(err);
  }
};


/**
 * LOGIN
 * - Validate email/password
 * - Create new sessionId → single active login device
 * - Return JWT
 */
exports.login = async (req, res, next) => {
  // const costFactor = parseInt(process.env.COST_FACTOR, 10) || 10;
  // bcrypt.hash("12345", costFactor, (err, hashedPassword) => {
  //   if (err) {
  //     console.error('Error hashing password:', err);
  //   } else {
  //     console.log('Password yang di-hash:', hashedPassword);
  //   }
  // });
  try {
    const User = getUserModel();
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ success: false, error: 'email & password required' });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(401).json({ success: false, error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid)
      return res.status(401).json({ success: false, error: 'Invalid credentials' });

    // NEW session → invalidate previous login
    const sessionId = uuidv4();

    user.sessionId = sessionId;
    await user.save();

    const token = jwt.sign(
      { userId: user._id, role: user.role, sessionId },
      process.env.JWT_SECRET,
      { expiresIn: JWT_EXP }
    );

    return res.json({
      success: true,
      data: {
        token,
        expiresIn: JWT_EXP,
        role: user.role
      }
    });

  } catch (err) {
    next(err);
  }
};


/**
 * LOGOUT
 * - Clear sessionId → any existing token becomes invalid
 */
exports.logout = async (req, res, next) => {
  try {
    const User = getUserModel();

    if (!req.user)
      return res.status(401).json({ success: false, error: 'Unauthorized' });

    const found = await User.findById(req.user._id);
    if (!found)
      return res.status(404).json({ success: false, error: 'User not found' });

    found.sessionId = null;
    await found.save();

    return res.json({ success: true, message: 'Logged out' });
  } catch (err) {
    next(err);
  }
};
