
const express = require("express");
const router = express.Router();

const {
  signup,
  login,
  getMe
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

// Signup
router.post("/signup", signup);

// Login
router.post("/login", login);

// Current logged-in user
router.get("/me", authMiddleware, getMe);

module.exports = router;
