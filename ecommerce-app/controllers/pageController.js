// controllers/pageController.js
// Simple pages that don't belong to a specific resource: home page and
// the logged-in user's personal dashboard.

const Product = require('../models/Product');
const Order = require('../models/Order');

// GET /
exports.home = async (req, res) => {
  try {
    const featuredProducts = await Product.find().sort({ createdAt: -1 }).limit(8);
    const categories = await Product.distinct('category');
    res.render('index', { title: 'Home', featuredProducts, categories });
  } catch (err) {
    console.error(err);
    res.render('index', { title: 'Home', featuredProducts: [], categories: [] });
  }
};

// GET /dashboard
exports.dashboard = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.session.user.id })
      .sort({ createdAt: -1 })
      .limit(5);
    const orderCount = await Order.countDocuments({ user: req.session.user.id });

    res.render('dashboard/dashboard', {
      title: 'My Dashboard',
      orders,
      orderCount,
    });
  } catch (err) {
    console.error(err);
    req.session.errorMsg = 'Could not load dashboard.';
    res.redirect('/');
  }
};
