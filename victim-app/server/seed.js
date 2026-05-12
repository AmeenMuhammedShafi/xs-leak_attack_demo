const mongoose = require('mongoose');
require('dotenv').config();

const Product = require('./models/Product');

const products = [
  // Electronics
  { id: 'p1', name: 'iPhone 15 Pro', category: 'Electronics', price: 999, description: 'Latest Apple smartphone' },
  { id: 'p2', name: 'Samsung Laptop', category: 'Electronics', price: 1299, description: 'High-performance Windows laptop' },
  { id: 'p3', name: 'Sony Headphones', category: 'Electronics', price: 349, description: 'Premium wireless headphones' },
  { id: 'p4', name: 'iPad Pro', category: 'Electronics', price: 1099, description: 'Powerful tablet' },
  { id: 'p5', name: 'MacBook Air', category: 'Electronics', price: 1199, description: 'Lightweight laptop' },
  
  // Fashion
  { id: 'p6', name: 'Nike Running Shoes', category: 'Fashion', price: 129, description: 'Professional running shoes' },
  { id: 'p7', name: 'Winter Jacket', category: 'Fashion', price: 199, description: 'Warm winter coat' },
  { id: 'p8', name: 'Designer Jeans', category: 'Fashion', price: 89, description: 'Premium denim' },
  { id: 'p9', name: 'Leather Boots', category: 'Fashion', price: 159, description: 'Elegant leather boots' },
  { id: 'p10', name: 'Summer Dress', category: 'Fashion', price: 79, description: 'Light summer clothing' },
  
  // Books
  { id: 'p11', name: 'Science Fiction Novel', category: 'Books', price: 14.99, description: 'Award-winning sci-fi novel' },
  { id: 'p12', name: 'Programming Guide', category: 'Books', price: 45, description: 'Advanced programming techniques' },
  { id: 'p13', name: 'Mystery Thriller', category: 'Books', price: 12.99, description: 'Suspenseful mystery' },
  { id: 'p14', name: 'Philosophy Book', category: 'Books', price: 19.99, description: 'Modern philosophy essays' },
  { id: 'p15', name: 'Cookbook', category: 'Books', price: 24.99, description: 'Recipes from around the world' }
];

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/victim-shop', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log('Connected to MongoDB');

    // Clear existing products
    await Product.deleteMany({});
    console.log('Cleared existing products');

    // Insert new products
    await Product.insertMany(products);
    console.log('✅ Database seeded with products');

    await mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
