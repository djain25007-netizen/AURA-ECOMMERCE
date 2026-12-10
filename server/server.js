
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const dotenv = require("dotenv");

dotenv.config();

const connectDB = require("./src/config/db");
const productRoutes = require("./src/routes/productRoutes");
const orderRoutes = require("./src/routes/orderRoutes");
const authRoutes = require("./src/routes/authRoutes");

const app = express();

// MIDDLEWARE
app.use(helmet());

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      "http://localhost:5174",
      "http://127.0.0.1:5174"
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    credentials: true
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// HEALTH CHECK
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Aura E-Commerce Backend is working"
  });
});

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

// INVALID ROUTE
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found"
  });
});

// START SERVER
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log("--------------------------------");
      console.log("AURA E-COMMERCE SERVER STARTED");
      console.log("--------------------------------");
      console.log(`Server running on port ${PORT}`);
      console.log("MongoDB connected successfully");
      console.log("Auth API: /api/auth");
      console.log("Products API: /api/products");
      console.log("Orders API: /api/orders");
      console.log("--------------------------------");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
