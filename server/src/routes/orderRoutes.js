
const express = require("express");
const router = express.Router();

const {
  createOrder,
  getMyOrders
} = require("../controllers/orderController");

const authMiddleware = require("../middleware/authMiddleware");

// Place Order (Login Required)
router.post("/", authMiddleware, createOrder);

// Get My Order History (Login Required)
router.get("/my", authMiddleware, getMyOrders);

module.exports = router;
