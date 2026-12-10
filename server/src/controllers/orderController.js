
const Order = require("../models/order");

// CREATE ORDER
const createOrder = async (req, res) => {
  try {
    const { customer, items } = req.body;

    if (
      !customer ||
      !customer.name ||
      !customer.phone ||
      !customer.address ||
      !customer.city ||
      !customer.pincode
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required customer details"
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your order has no products"
      });
    }

    if (
      items.some(item =>
        !item.product ||
        !item.name ||
        !Number.isFinite(Number(item.price)) ||
        Number(item.price) < 0 ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product details"
      });
    }

    const calculatedTotal = items.reduce((sum, item) => {
      return sum + Number(item.price) * Number(item.quantity);
    }, 0);

    const order = await Order.create({
      user: req.user.id,

      customer: {
        name: customer.name,
        phone: customer.phone,
        email: req.user.email || customer.email || "",
        address: customer.address,
        city: customer.city,
        pincode: customer.pincode
      },

      items: items.map(item => ({
        product: item.product,
        name: item.name,
        price: Number(item.price),
        quantity: Number(item.quantity)
      })),

      totalAmount: calculatedTotal,
      paymentMethod: "Cash on Delivery",
      paymentStatus: "Pending",
      orderStatus: "Placed"
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order
    });

  } catch (error) {
    console.error("Order Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to place order"
    });
  }
};


// GET LOGGED-IN USER ORDERS
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    console.error("Order History Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order history"
    });
  }
};


module.exports = {
  createOrder,
  getMyOrders
};
