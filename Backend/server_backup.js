
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// DATABASE CONNECTION
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully");
    seedProducts();
  })
  .catch(error => console.log("MongoDB Error:", error.message));

// PRODUCT MODEL
const productSchema = new mongoose.Schema({
  id: { type: Number, unique: true },
  name: String,
  category: String,
  price: Number,
  emoji: String,
  rating: Number,
  stock: Number,
  description: String
});

const Product = mongoose.model("Product", productSchema);

// USER MODEL
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, lowercase: true },
  password: String,
  role: { type: String, default: "customer" }
});

const User = mongoose.model("User", userSchema);

// ORDER MODEL
const orderSchema = new mongoose.Schema({
  id: { type: Number, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  date: String,
  customer: Object,
  items: Array,
  payment: String,
  totalItems: Number,
  totalPrice: Number,
  status: { type: String, default: "Order Placed" }
});

const Order = mongoose.model("Order", orderSchema);

// DEFAULT PRODUCTS
const defaultProducts = [
  {
    id: 1,
    name: "Wireless Headphones",
    category: "Electronics",
    price: 1499,
    emoji: "🎧",
    rating: 4.5,
    stock: 20,
    description: "Enjoy high-quality sound with comfortable wireless headphones."
  },
  {
    id: 2,
    name: "Smart Watch",
    category: "Electronics",
    price: 2499,
    emoji: "⌚",
    rating: 4.7,
    stock: 15,
    description: "Track your daily activities with this stylish smart watch."
  },
  {
    id: 3,
    name: "Casual Sneakers",
    category: "Fashion",
    price: 1999,
    emoji: "👟",
    rating: 4.3,
    stock: 12,
    description: "Comfortable sneakers for everyday use."
  },
  {
    id: 4,
    name: "Classic Handbag",
    category: "Accessories",
    price: 999,
    emoji: "👜",
    rating: 4.6,
    stock: 25,
    description: "A stylish handbag for everyday occasions."
  },
  {
    id: 5,
    name: "Premium Sunglasses",
    category: "Accessories",
    price: 799,
    emoji: "🕶️",
    rating: 4.2,
    stock: 18,
    description: "Modern sunglasses with a stylish design."
  },
  {
    id: 6,
    name: "Running Shoes",
    category: "Fashion",
    price: 1799,
    emoji: "👟",
    rating: 4.4,
    stock: 10,
    description: "Lightweight running shoes for daily workouts."
  },
  {
    id: 7,
    name: "Bluetooth Speaker",
    category: "Electronics",
    price: 1299,
    emoji: "🔊",
    rating: 4.5,
    stock: 14,
    description: "Portable speaker with clear sound."
  },
  {
    id: 8,
    name: "Travel Backpack",
    category: "Accessories",
    price: 1199,
    emoji: "🎒",
    rating: 4.3,
    stock: 22,
    description: "A spacious backpack for travel and everyday use."
  }
];

async function seedProducts() {
  const count = await Product.countDocuments();

  if (count === 0) {
    await Product.insertMany(defaultProducts);
    console.log("Default products added");
  }
}

// AUTHENTICATION
function verifyToken(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    req.user = jwt.verify(
      header.split(" ")[1],
      process.env.JWT_SECRET
    );
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
}

async function verifyAdmin(req, res, next) {
  const user = await User.findById(req.user.userId);

  if (!user || user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }

  next();
}

// REGISTER
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: "Password must have at least 8 characters" });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: "customer"
    });

    res.status(201).json({ message: "Registration successful" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// LOGIN
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: String(email || "").toLowerCase().trim()
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET PRODUCTS
app.get("/api/products", async (req, res) => {
  try {
    const products = await Product.find().sort({ id: 1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET PRODUCT BY ID
app.get("/api/products/:id", async (req, res) => {
  try {
    const product = await Product.findOne({ id: Number(req.params.id) });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PLACE ORDER
app.post("/api/orders", verifyToken, async (req, res) => {
  try {
    const { customer, items, payment } = req.body;

    if (!customer || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Invalid order details" });
    }

    const orderItems = [];
    let totalPrice = 0;
    let totalItems = 0;

    for (const item of items) {
      const product = await Product.findOne({ id: Number(item.id) });
      const quantity = Number(item.quantity);

      if (!product || !Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({ message: "Invalid product or quantity" });
      }

      if (product.stock < quantity) {
        return res.status(400).json({
          message: `${product.name} has insufficient stock`
        });
      }

      orderItems.push({
        id: product.id,
        name: product.name,
        emoji: product.emoji,
        price: product.price,
        quantity
      });

      totalPrice += product.price * quantity;
      totalItems += quantity;
    }

    for (const item of orderItems) {
      const result = await Product.updateOne(
        { id: item.id, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } }
      );

      if (result.modifiedCount !== 1) {
        throw new Error("Stock changed during checkout. Please try again.");
      }
    }

    const order = await Order.create({
      id: Date.now(),
      userId: req.user.userId,
      date: new Date().toLocaleString("en-IN"),
      customer,
      items: orderItems,
      payment: payment || "Cash on Delivery",
      totalItems,
      totalPrice,
      status: "Order Placed"
    });

    res.status(201).json({
      message: "Order placed successfully",
      order
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET ORDERS
app.get("/api/orders", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    const filter = user.role === "admin" ? {} : { userId: user._id };

    const orders = await Order.find(filter).sort({ _id: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// UPDATE STOCK - ADMIN
app.patch("/api/products/:id/stock", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const change = Number(req.body.change);

    if (!Number.isInteger(change) || change === 0) {
      return res.status(400).json({ message: "Invalid stock change" });
    }

    const product = await Product.findOne({ id: Number(req.params.id) });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (product.stock + change < 0) {
      return res.status(400).json({ message: "Stock cannot be negative" });
    }

    product.stock += change;
    await product.save();

    res.json({ message: "Stock updated", product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// UPDATE ORDER STATUS - ADMIN
app.patch("/api/orders/:id/status", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const allowed = [
      "Order Placed",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled"
    ];

    if (!allowed.includes(req.body.status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    const order = await Order.findOne({ id: Number(req.params.id) });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.status = req.body.status;
    await order.save();

    res.json({ message: "Order status updated", order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// CANCEL ORDER
app.patch("/api/orders/:id/cancel", verifyToken, async (req, res) => {
  try {
    const order = await Order.findOne({
      id: Number(req.params.id),
      userId: req.user.userId
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (!["Order Placed", "Processing"].includes(order.status)) {
      return res.status(400).json({
        message: "This order cannot be cancelled"
      });
    }

    for (const item of order.items) {
      await Product.updateOne(
        { id: item.id },
        { $inc: { stock: item.quantity } }
      );
    }

    order.status = "Cancelled";
    await order.save();

    res.json({ message: "Order cancelled successfully", order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// HOME
app.get("/", (req, res) => {
  res.send("ShopMate API is running successfully");
});

// START SERVER
app.listen(PORT, () => {
  console.log(`ShopMate server running on port ${PORT}`);
});
