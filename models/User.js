const mongoose = require('mongoose');
const { getDB } = require('../config/db');

const UserSchema = new mongoose.Schema({
  email: { type: String, unique: true },
  passwordHash: String,
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  sessionId: { type: String, default: null }
}, { timestamps: true });

let UserModel = null;

module.exports = function getUserModel() {
  if (!UserModel) {
    const db = getDB();
    UserModel = db.model("User", UserSchema);
  }
  return UserModel;
};
