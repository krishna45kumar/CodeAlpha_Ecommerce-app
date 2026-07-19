// seed.js
// Run with: node seed.js
// Creates one admin account and a handful of sample products so you can
// explore the app immediately without manually creating data.

require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Product = require('./models/Product');
const Cart = require('./models/Cart');

const sampleProducts = [
  {
    name: 'Wireless Headphones',
    description: 'Over-ear Bluetooth headphones with active noise cancellation and 30-hour battery life.',
    price: 79.99,
    category: 'Electronics',
    stock: 25,
  },
  {
    name: 'Smart Watch',
    description: 'Fitness tracking smartwatch with heart-rate monitor, GPS, and 7-day battery.',
    price: 129.99,
    category: 'Electronics',
    stock: 15,
  },
  {
    name: 'Running Shoes',
    description: 'Lightweight breathable running shoes with cushioned sole for daily training.',
    price: 59.99,
    category: 'Footwear',
    stock: 40,
  },
  {
    name: 'Backpack',
    description: 'Durable 25L backpack with padded laptop compartment, perfect for work or travel.',
    price: 45.0,
    category: 'Accessories',
    stock: 30,
  },
  {
    name: 'Coffee Maker',
    description: 'Programmable 12-cup drip coffee maker with auto shut-off and reusable filter.',
    price: 39.99,
    category: 'Home & Kitchen',
    stock: 20,
  },
  {
    name: 'Yoga Mat',
    description: 'Non-slip extra-thick yoga mat, eco-friendly TPE material, includes carry strap.',
    price: 24.99,
    category: 'Sports',
    stock: 50,
  },
];

async function seed() {
  await connectDB();

  console.log('Clearing existing products...');
  await Product.deleteMany({});

  console.log('Creating sample products...');
  await Product.insertMany(sampleProducts);

  const adminEmail = 'admin@shop.com';
  const existingAdmin = await User.findOne({ email: adminEmail });

  if (!existingAdmin) {
    console.log('Creating admin user...');
    const admin = await User.create({
      name: 'Admin',
      email: adminEmail,
      password: 'admin123', // will be hashed automatically by the User model
      role: 'admin',
    });
    await Cart.create({ user: admin._id, items: [] });
    console.log(`Admin created -> email: ${adminEmail} / password: admin123`);
  } else {
    console.log('Admin user already exists, skipping.');
  }

  console.log('Seeding complete!');
  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
