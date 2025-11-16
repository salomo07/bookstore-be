const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const authMiddleware = require('../middleware/auth');

// LOGIN untuk customer & admin
router.post("/login", authController.login);
router.post("/logout", authMiddleware, authController.logout);

module.exports = router;
