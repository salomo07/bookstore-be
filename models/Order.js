const mongoose = require('mongoose');
const { getDB } = require('../config/db');

const OrderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  items: [{
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
    qty: Number,
    price: Number
  }],
  totalAmount: Number,
  status: { type: String, enum: ['pending','success','failed'], default: 'pending' },
  paymentProviderReference: String
}, { timestamps: true });

// module.exports = mongoose.model('Order', OrderSchema);
module.exports = () => getDB().model("Order", OrderSchema);
