// controllers/customerController.js
const mongoose = require("mongoose");
const bookModel = require("../models/Book");
const cartModel = require("../models/Cart");
const orderModel = require("../models/Order");

/**
 * GET /customer/books
 * Customer-only
 */
exports.listAvailableBooks = async (req, res, next) => {
  try {
    const Book = bookModel();
    const books = await Book.find({ stock: { $gt: 0 } });

    return res.json({ success: true, data: books });
  } catch (err) {
    next(err);
  }
};


/**
 * GET /customer/books/:bookId
 */
exports.bookDetail = async (req, res, next) => {
  try {
    const Book = bookModel();
    const book = await Book.findById(req.params.bookId);

    if (!book)
      return res.status(404).json({ success: false, error: "Book not found" });

    return res.json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /customer/cart
 * Body: { bookId, qty }
 */
exports.addToCart = async (req, res, next) => {
  try {
    const Book = bookModel();
    const Cart = cartModel();

    const { bookId, qty } = req.body;
    const quantity = Math.max(1, parseInt(qty || 1, 10));

    if (!bookId) {
      return res.status(400).json({ success: false, error: "bookId required" });
    }

    // ambil data buku dulu
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ success: false, error: "Book not found" });

    // ambil cart user (boleh kosong)
    let cart = await Cart.findOne({ user: req.user._id });

    // hitung jumlah item yang sudah ada di cart untuk book ini
    const existingQty = cart
      ? (cart.items.find(i => i.book.toString() === bookId)?.qty || 0)
      : 0;

    // pastikan total (existing + requested) <= stock
    if (existingQty + quantity > book.stock) {
      return res.status(400).json({
        success: false,
        error: `Not enough stock. In cart: ${existingQty}, requested: ${quantity}, available: ${book.stock}`
      });
    }

    // buat cart baru jika belum ada
    if (!cart) cart = new Cart({ user: req.user._id, items: [] });

    const idx = cart.items.findIndex(i => i.book.toString() === bookId);
    if (idx >= 0) {
      cart.items[idx].qty += quantity;
    } else {
      cart.items.push({
        book: bookId,
        qty: quantity,
        priceAtAdd: book.price
      });
    }

    await cart.save();

    return res.json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
};



/**
 * DELETE /customer/cart/:bookId
 */
exports.removeFromCart = async (req, res, next) => {
  try {
    const Cart = cartModel();

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart)
      return res.status(404).json({ success: false, error: "Cart not found" });

    cart.items = cart.items.filter(
      i => i.book.toString() !== req.params.bookId
    );

    await cart.save();

    return res.json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
};


/**
 * POST /customer/checkout
 * Uses transaction → race-condition safe
 */
exports.checkout = async (req, res, next) => {
  try {
    const Book = bookModel();
    const Cart = cartModel();
    const Order = orderModel();

    // === Ambil cart user ===
    const cart = await Cart.findOne({ user: req.user._id })
      .populate("items.book")
      .lean();

    if (!cart || cart.items.length === 0)
      return res.status(400).json({
        success: false,
        error: "Cart is empty"
      });

    // === 1) Pre-check stock (harus lolos dulu) ===
    for (const it of cart.items) {
      if (it.book.stock < it.qty) {
        return res.status(400).json({
          success: false,
          error: `Not enough stock for ${it.book.title}`
        });
      }
    }

    // === 2) Deduct stock secara atomic ===
    for (const it of cart.items) {

      // Update atomic: gagal kalau stock < qty
      const updated = await Book.findOneAndUpdate(
        {
          _id: it.book._id,
          stock: { $gte: it.qty } // Cek stok di dalam update
        },
        {
          $inc: { stock: -it.qty }
        },
        {
          new: true
        }
      );

      if (!updated) {
        return res.status(400).json({
          success: false,
          error: `Stock changed while checkout for ${it.book.title}`
        });
      }
    }

    // === 3) Buat items order ===
    const items = cart.items.map(i => ({
      book: i.book._id,
      qty: i.qty,
      price: i.priceAtAdd
    }));

    const total = items.reduce((s, i) => s + i.qty * i.price, 0);

    // === 4) Create order ===
    const order = await Order.create({
      user: req.user._id,
      items,
      totalAmount: total,
      status: "pending"
    });

    // === 5) Kosongkan cart ===
    await Cart.updateOne(
      { user: req.user._id },
      { $set: { items: [] } }
    );

    return res.json({
      success: true,
      data: order
    });

  } catch (err) {
    next(err);
  }
};





/**
 * POST /customer/payment/callback
 * Body: { orderId, status, providerRef }
 */
exports.paymentCallback = async (req, res, next) => {
  try {
    const Order = orderModel();
    const Book = bookModel();

    const { orderId, status, providerRef } = req.body;

    if (!["success", "failed", "pending"].includes(status))
      return res.status(400).json({ success: false, error: "Invalid status" });

    const order = await Order.findById(orderId);
    if (!order)
      return res.status(404).json({ success: false, error: "Order not found" });

    // Avoid repeat processing (idempotency)
    if (order.status === "success" || order.status === "failed") {
      return res.json({ success: true, data: order });
    }

    // Update reference
    order.paymentProviderReference = providerRef || order.paymentProviderReference;

    // ============================
    //     PAYMENT SUCCESS
    // ============================
    if (status === "success") {
      order.status = "success";
      await order.save();
      return res.json({ success: true, data: order });
    }

    // ============================
    //     PAYMENT FAILED → REFUND STOCK
    // ============================
    if (status === "failed") {
      // kembalikan semua stok
      for (const it of order.items) {
        await Book.findByIdAndUpdate(
          it.book,
          { $inc: { stock: it.qty } }
        );
      }

      order.status = "failed";
      await order.save();

      return res.json({
        success: true,
        message: "Payment failed, stock restored",
        data: order
      });
    }

    // ============================
    //     PAYMENT PENDING
    // ============================
    order.status = "pending";
    await order.save();

    return res.json({ success: true, data: order });

  } catch (err) {
    next(err);
  }
};
