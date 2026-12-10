
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Product = require("./src/models/product");

dotenv.config();

const products = [
  // FASHION
  { name: "Classic Black Hoodie", category: "Fashion", price: 1299, rating: 4.5, image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600", description: "Comfortable premium black hoodie", stock: 20 },
  { name: "White Casual Sneakers", category: "Fashion", price: 1999, rating: 4.7, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600", description: "Stylish everyday sneakers", stock: 15 },
  { name: "Men Denim Jacket", category: "Fashion", price: 2499, rating: 4.4, image: "https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=600", description: "Classic denim jacket", stock: 12 },
  { name: "Premium T-Shirt", category: "Fashion", price: 799, rating: 4.3, image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600", description: "Soft cotton everyday t-shirt", stock: 30 },
  { name: "Casual Backpack", category: "Fashion", price: 1499, rating: 4.6, image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600", description: "Modern everyday backpack", stock: 18 },

  // ELECTRONICS
  { name: "Premium Headphones", category: "Electronics", price: 1999, rating: 4.5, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600", description: "Premium wireless headphones", stock: 10 },
  { name: "Smart Watch", category: "Electronics", price: 2999, rating: 4.6, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600", description: "Modern smartwatch", stock: 14 },
  { name: "Wireless Earbuds", category: "Electronics", price: 1599, rating: 4.4, image: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=600", description: "Compact wireless earbuds", stock: 22 },
  { name: "Digital Camera", category: "Electronics", price: 8999, rating: 4.8, image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600", description: "Capture memorable moments", stock: 5 },
  { name: "Bluetooth Speaker", category: "Electronics", price: 1799, rating: 4.5, image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600", description: "Portable Bluetooth speaker", stock: 16 },

  // ACCESSORIES
  { name: "Classic Sunglasses", category: "Accessories", price: 999, rating: 4.3, image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600", description: "Trendy everyday sunglasses", stock: 25 },
  { name: "Leather Wallet", category: "Accessories", price: 699, rating: 4.4, image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600", description: "Minimal leather wallet", stock: 20 },
  { name: "Premium Wrist Watch", category: "Accessories", price: 2199, rating: 4.7, image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=600", description: "Elegant wrist watch", stock: 12 },
  { name: "Travel Backpack", category: "Accessories", price: 1899, rating: 4.5, image: "https://images.unsplash.com/photo-1622560480654-d96214fdc887?w=600", description: "Spacious travel backpack", stock: 10 },
  { name: "Fashion Handbag", category: "Accessories", price: 1599, rating: 4.6, image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600", description: "Stylish everyday handbag", stock: 15 },

  // LIFESTYLE
  { name: "Coffee Maker", category: "Lifestyle", price: 3499, rating: 4.6, image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600", description: "Enjoy fresh coffee at home", stock: 8 },
  { name: "Modern Table Lamp", category: "Lifestyle", price: 1299, rating: 4.4, image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600", description: "Elegant home lighting", stock: 13 },
  { name: "Ceramic Coffee Mug", category: "Lifestyle", price: 399, rating: 4.3, image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600", description: "Minimal ceramic coffee mug", stock: 30 },
  { name: "Indoor Plant", category: "Lifestyle", price: 599, rating: 4.5, image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600", description: "Beautiful indoor decorative plant", stock: 20 },
  { name: "Home Decor Vase", category: "Lifestyle", price: 899, rating: 4.4, image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=600", description: "Modern decorative vase", stock: 11 }
];

async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Product.insertMany(products);

    console.log("20 products added successfully!");
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedProducts();
