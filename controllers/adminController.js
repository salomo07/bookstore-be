// controllers/adminController.js
const getBookModel = require('../models/Book');
const getOrderModel = require('../models/Order');

/**
 * List all books (admin)
 */
exports.listAllBooks = async (req, res, next) => {
  try {
    const Book = getBookModel();
    const books = await Book.find();
    res.json({ success: true, data: books });
  } catch (err) { next(err); }
};

/**
 * GET /admin/books/:bookId
 */
exports.bookDetail = async (req, res, next) => {
  try {
    const Book = getBookModel();
    const book = await Book.findById(req.params.bookId);

    if (!book)
      return res.status(404).json({ success: false, error: "Book not found" });

    return res.json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
};

/**
 * Add new book
 */
exports.addBook = async (req, res, next) => {
  try {
    const Book = getBookModel();
    const { title, author, description, price, stock } = req.body;

    const book = await Book.create({ title, author, description, price, stock });
    res.status(201).json({ success: true, data: book });
  } catch (err) { next(err); }
};

/**
 * Update stock (+/-)
 */
exports.updateStock = async (req, res, next) => {
  try {
    const Book = getBookModel();
    const { bookId } = req.params;
    const { delta } = req.body;
    if (typeof delta !== 'number') return res.status(400).json({ success: false, error: "delta must be a number" });
    const updated = await Book.findByIdAndUpdate(
      bookId,
      { $inc: { stock: delta } },
      { new: true }
    );

    if (!updated) return res.status(404).json({ success: false, error: 'Book not found' });

    res.json({ success: true, data: updated });
  } catch (err) { next(err); }
};

/**
 * Delete book
 */
exports.deleteBook = async (req, res, next) => {
  try {
    const Book = getBookModel();
    const { bookId } = req.params;
    await Book.findByIdAndDelete(bookId);
    res.json({ success: true });
  } catch (err) { next(err); }
};

/**
 * List all orders
 */
exports.listOrders = async (req, res, next) => {
  try {
    const Order = getOrderModel();
    const orders = await Order.find()
      .populate('user')
      .populate('items.book');

    res.json({ success: true, data: orders });
  } catch (err) { next(err); }
};

/**
 * Sales report
 */
exports.salesReport = async (req, res, next) => {
  try {
    const Order = getOrderModel();

    const report = await Order.aggregate([
      { $match: { status: 'success' } },
      { $unwind: '$items' },
      { $group: {
          _id: '$items.book',
          soldQty: { $sum: '$items.qty' },
          revenue: { $sum: { $multiply: ['$items.qty', '$items.price'] } }
      }},
      { $lookup: {
          from: 'books',
          localField: '_id',
          foreignField: '_id',
          as: 'book'
      }},
      { $unwind: '$book' },
      { $project: {
          bookId: '$_id',
          title: '$book.title',
          soldQty: 1,
          revenue: 1,
          remainingStock: '$book.stock'
      }}
    ]);

    res.json({ success: true, data: report });
  } catch (err) { next(err); }
};
