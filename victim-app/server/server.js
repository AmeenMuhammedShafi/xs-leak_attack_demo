const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();
require('express-async-errors');

const app = express();

// CORS configuration to allow cross-origin requests
app.use(cors({
  origin: ['http://localhost:3001', 'http://localhost:3002', '*'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'x-user-id']
}));

app.use(express.json());
app.use(cookieParser());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/victim-shop', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('✅ MongoDB connected');
}).catch(err => {
  console.error('❌ MongoDB connection error:', err);
});

// Import Models
const User = require('./models/User');
const Cart = require('./models/Cart');
const Order = require('./models/Order');
const Wishlist = require('./models/Wishlist');
const SearchHistory = require('./models/SearchHistory');
const ViewHistory = require('./models/ViewHistory');
const Product = require('./models/Product');

// Middleware
const authMiddleware = async (req, res, next) => {
  // Check cookie first (for cross-origin requests), then header (for same-origin)
  const userId = req.cookies.userId || req.headers['x-user-id'];
  console.log('Auth check - Cookie:', req.cookies.userId, 'Header:', req.headers['x-user-id']);
  if (!userId) {
    console.log('❌ Auth failed - no userId');
    return res.status(401).json({ error: 'Not authenticated' });
  }
  req.userId = userId;
  console.log('✅ Auth passed for user:', userId);
  next();
};

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  const { username, password } = req.body;
  let user = await User.findOne({ username });
  if (user) return res.status(400).json({ error: 'User exists' });
  
  user = await User.create({ username, password });
  res.cookie('userId', user._id.toString(), { 
    httpOnly: false,
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000 
  });
  res.json({ userId: user._id, username: user.username });
});

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  res.cookie('userId', user._id.toString(), { 
    httpOnly: false,
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000 
  });
  res.json({ userId: user._id, username: user.username });
});

// Logout
app.post('/api/auth/logout', async (req, res) => {
  res.clearCookie('userId');
  res.json({ success: true });
});

// Products Endpoint
app.get('/api/products', async (req, res) => {
  try {
    const category = req.query.category;
    const query = category ? { category } : {};
    const products = await Product.find(query);
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

app.get('/api/products/categories', async (req, res) => {
  try {
    const categories = await Product.distinct('category');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// PROTECTED ENDPOINTS - Natural timing variations based on data volume

// 1. Cart Endpoint: empty → fast, many items → slower
app.get('/api/cart', authMiddleware, async (req, res) => {
  console.log('🛒 /api/cart called for user:', req.userId);
  const cart = await Cart.findOne({ userId: req.userId }).populate('items.productId');
  const itemCount = cart?.items?.length || 0;
  console.log('   Cart items:', itemCount);
  
  let delay = 0;
  // Simulate natural processing time based on cart size
  if (cart && cart.items.length > 0) {
    delay = 50 + Math.random() * 80;
    console.log('   Adding delay:', Math.round(delay) + 'ms');
    await new Promise(r => setTimeout(r, delay));
  }
  
  res.json(cart || { items: [] });
});

app.post('/api/cart/add', authMiddleware, async (req, res) => {
  const { productId } = req.body;
  let cart = await Cart.findOne({ userId: req.userId });
  if (!cart) cart = await Cart.create({ userId: req.userId, items: [] });
  
  cart.items.push({ productId, quantity: 1 });
  await cart.save();
  res.json(cart);
});

// 2. Orders Endpoint: no orders → fast, many orders → slower
app.get('/api/orders', authMiddleware, async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 10;
  
  const orders = await Order.find({ userId: req.userId })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('items.productId');
  
  // Natural slowness from pagination + DB load
  if (orders.length > 0) {
    await new Promise(r => setTimeout(r, 60 + Math.random() * 100)); // +60-160ms for orders
  }
  
  res.json({ orders, page, hasMore: orders.length === limit });
});

app.post('/api/orders/create', authMiddleware, async (req, res) => {
  const cart = await Cart.findOne({ userId: req.userId });
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ error: 'Cart empty' });
  }
  
  const order = await Order.create({
    userId: req.userId,
    items: cart.items,
    total: Math.random() * 500 + 50
  });
  
  cart.items = [];
  await cart.save();
  
  res.json(order);
});

// 3. Search Endpoint: no results → fast, results → slower
app.get('/api/search', authMiddleware, async (req, res) => {
  const query = req.query.q || '';
  
  // Log search
  if (query) {
    await SearchHistory.create({ userId: req.userId, query });
  }
  
  // Simulate search with DB load
  const mockProducts = [
    { id: 1, name: 'iPhone 15', category: 'Electronics' },
    { id: 2, name: 'Samsung Laptop', category: 'Electronics' },
    { id: 3, name: 'Running Shoes', category: 'Fashion' },
    { id: 4, name: 'Winter Jacket', category: 'Fashion' },
    { id: 5, name: 'Science Fiction Novel', category: 'Books' }
  ];
  
  const results = mockProducts.filter(p => 
    p.name.toLowerCase().includes(query.toLowerCase())
  );
  
  // More results → slower (natural DB processing)
  if (results.length > 0) {
    await new Promise(r => setTimeout(r, 50 + Math.random() * 100)); // +50-150ms for results
  }
  
  res.json(results);
});

// 4. Recent Viewed Categories: not visited → fast, visited → slower
app.get('/api/recent/:category', authMiddleware, async (req, res) => {
  const { category } = req.params;
  
  // Check if category was viewed
  const viewRecord = await ViewHistory.findOne({ userId: req.userId, category });
  
  // If viewed before, simulate retrieval cost
  if (viewRecord) {
    await new Promise(r => setTimeout(r, 45 + Math.random() * 90)); // +45-135ms if visited
  }
  
  // Log this view
  if (!viewRecord) {
    await ViewHistory.create({ userId: req.userId, category });
  } else {
    viewRecord.lastViewed = new Date();
    await viewRecord.save();
  }
  
  res.json({ 
    category, 
    recentItems: viewRecord ? ['item1', 'item2', 'item3'] : []
  });
});

// 5. Wishlist: empty → fast, many items → slower
app.get('/api/wishlist', authMiddleware, async (req, res) => {
  const wishlist = await Wishlist.findOne({ userId: req.userId }).populate('items');
  
  // More items → slower (natural processing)
  if (wishlist && wishlist.items.length > 0) {
    await new Promise(r => setTimeout(r, 50 + Math.random() * 80)); // +50-130ms for items
  }
  
  res.json(wishlist || { items: [] });
});

app.post('/api/wishlist/add', authMiddleware, async (req, res) => {
  const { productId } = req.body;
  let wishlist = await Wishlist.findOne({ userId: req.userId });
  if (!wishlist) wishlist = await Wishlist.create({ userId: req.userId, items: [] });
  
  wishlist.items.push(productId);
  await wishlist.save();
  res.json(wishlist);
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Victim app running on http://localhost:${PORT}`);
});
