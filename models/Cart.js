const mongoose = require('mongoose');
const { getDB } = require('../config/db');

const CartSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    qty: Number,
    priceAtAdd: Number
  }]
}, { timestamps: true });

let CartModel = null;

module.exports = function getCartModel() {
  if (!CartModel) {
    const db = getDB();
    CartModel = db.model("Cart", CartSchema);
  }
  return CartModel;
};
