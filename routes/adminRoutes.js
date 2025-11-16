const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/auth');
const role = require('../middleware/roles');

// BOOKS
router.get('/books', authMiddleware, role('admin'), adminController.listAllBooks);
router.get('/books/:bookId', authMiddleware, role('admin'), adminController.bookDetail);
router.post('/books', authMiddleware, role('admin'), adminController.addBook);
router.post('/books/:bookId/stock', authMiddleware, role('admin'), adminController.updateStock);
router.delete('/books/:bookId', authMiddleware, role('admin'), adminController.deleteBook);

// ORDERS
router.get('/orders', authMiddleware, role('admin'), adminController.listOrders);

// SALES REPORT
router.get('/reports/sales', authMiddleware, role('admin'), adminController.salesReport);

module.exports = router;
