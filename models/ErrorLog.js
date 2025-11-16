const mongoose = require('mongoose');
const { getDB } = require('../config/db');

const ErrorLogSchema = new mongoose.Schema({
  message: String,
  stack: String,
  route: String,
  method: String,
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  meta: Object
}, { timestamps: true });

let ErrorLogModel = null;

module.exports = () => {
  const db = getDB();

  // Jika model sudah pernah dibuat → kembalikan saja
  if (ErrorLogModel) return ErrorLogModel;

  // Jika belum dibuat → buat dari connection yang aktif
  ErrorLogModel = db.model("ErrorLog", ErrorLogSchema);
  return ErrorLogModel;
};
