const mongoose = require('mongoose');
const { getDB } = require('../config/db');

const BookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: String,
  description: String,
  price: { type: Number, default: 0},
  stock: { type: Number, default: 0 }
}, 
{ timestamps: true });

let BookModel = null;

module.exports = function getBookModel() {
  if (!BookModel) {
    const db = getDB(); // ← hanya dipanggil saat fungsi dipanggil, bukan saat require
    BookModel = db.model("Book", BookSchema);
  }
  return BookModel;
};
