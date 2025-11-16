const express = require("express");
const router = express.Router();

const customerController = require("../controllers/customerController");
const authMiddleware = require('../middleware/auth');
const role = require('../middleware/roles');
// Get list buku ready stock
router.get("/books", customerController.listAvailableBooks);

// Detail buku
router.get("/books/:bookId", customerController.bookDetail);

// Tambah ke keranjang
router.post("/cart/add",authMiddleware,role('customer'), customerController.addToCart);

// Hapus item dari keranjang
router.delete("/cart/remove/:bookId",authMiddleware,role('customer'), customerController.removeFromCart);

// Checkout
router.post("/checkout",authMiddleware,role('customer'), customerController.checkout);

// Callback pembayaran (boleh tanpa auth)
router.post("/payment/callback", customerController.paymentCallback);

module.exports = router;
