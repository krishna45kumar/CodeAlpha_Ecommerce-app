// controllers/adminController.js
// Admin-only management: products (CRUD), users, and order status updates.

const Product = require('../models/Product');
const User = require('../models/User');
const Order = require('../models/Order');
const path = require('path');
const fs = require('fs');

// GET /admin/dashboard
exports.dashboard = async (req, res) => {
  try {
    const [productCount, userCount, orderCount, orders] = await Promise.all([
      Product.countDocuments(),
      User.countDocuments({ role: 'user' }),
      Order.countDocuments(),
      Order.find().sort({ createdAt: -1 }).limit(5),
    ]);

    const revenueAgg = await Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);
    const totalRevenue = revenueAgg[0]?.total || 0;

    res.render('admin/dashboard', {
      title: 'Admin Dashboard',
      productCount,
      userCount,
      orderCount,
      totalRevenue,
      recentOrders: orders,
    });
  } catch (err) {
    console.error(err);
    req.session.errorMsg = 'Could not load admin dashboard.';
    res.redirect('/');
  }
};

// ---------- PRODUCT MANAGEMENT ----------

// GET /admin/products
exports.listProducts = async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.render('admin/products', { title: 'Manage Products', products });
};

// GET /admin/products/new
exports.showNewProductForm = (req, res) => {
  res.render('admin/product-form', {
    title: 'Add Product',
    product: null,
    formAction: '/admin/products',
  });
};

// POST /admin/products
exports.createProduct = async (req, res) => {
  try {
    const { name, description, price, category, stock } = req.body;
    const image = req.file ? `/uploads/products/${req.file.filename}` : undefined;

    await Product.create({
      name,
      description,
      price,
      category,
      stock,
      ...(image && { image }),
    });

    req.session.successMsg = 'Product created successfully.';
    res.redirect('/admin/products');
  } catch (err) {
    console.error(err);
    req.session.errorMsg = 'Could not create product.';
    res.redirect('/admin/products/new');
  }
};

// GET /admin/products/:id/edit
exports.showEditProductForm = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    req.session.errorMsg = 'Product not found.';
    return res.redirect('/admin/products');
  }
  res.render('admin/product-form', {
    title: 'Edit Product',
    product,
    formAction: `/admin/products/${product._id}?_method=PUT`,
  });
};

// PUT /admin/products/:id
exports.updateProduct = async (req, res) => {
  try {
    const { name, description, price, category, stock } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) {
      req.session.errorMsg = 'Product not found.';
      return res.redirect('/admin/products');
    }

    product.name = name;
    product.description = description;
    product.price = price;
    product.category = category;
    product.stock = stock;

    if (req.file) {
      // Remove old uploaded image if it exists and isn't the placeholder
      if (product.image && product.image.includes('/uploads/products/')) {
        const oldPath = path.join(__dirname, '..', product.image);
        fs.unlink(oldPath, () => {});
      }
      product.image = `/uploads/products/${req.file.filename}`;
    }

    await product.save();
    req.session.successMsg = 'Product updated successfully.';
    res.redirect('/admin/products');
  } catch (err) {
    console.error(err);
    req.session.errorMsg = 'Could not update product.';
    res.redirect('/admin/products');
  }
};

// DELETE /admin/products/:id
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (product && product.image && product.image.includes('/uploads/products/')) {
      const imgPath = path.join(__dirname, '..', product.image);
      fs.unlink(imgPath, () => {});
    }
    req.session.successMsg = 'Product deleted.';
    res.redirect('/admin/products');
  } catch (err) {
    console.error(err);
    req.session.errorMsg = 'Could not delete product.';
    res.redirect('/admin/products');
  }
};

// ---------- USER MANAGEMENT ----------

// GET /admin/users
exports.listUsers = async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.render('admin/users', { title: 'Manage Users', users });
};

// DELETE /admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (user && user.role === 'admin') {
      req.session.errorMsg = 'Cannot delete an admin account.';
      return res.redirect('/admin/users');
    }
    await User.findByIdAndDelete(req.params.id);
    req.session.successMsg = 'User deleted.';
    res.redirect('/admin/users');
  } catch (err) {
    console.error(err);
    req.session.errorMsg = 'Could not delete user.';
    res.redirect('/admin/users');
  }
};

// ---------- ORDER MANAGEMENT ----------

// GET /admin/orders
exports.listOrders = async (req, res) => {
  const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
  res.render('admin/orders', { title: 'Manage Orders', orders });
};

// PUT /admin/orders/:id/status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      req.session.errorMsg = 'Invalid status.';
      return res.redirect('/admin/orders');
    }
    await Order.findByIdAndUpdate(req.params.id, { status });
    req.session.successMsg = 'Order status updated.';
    res.redirect('/admin/orders');
  } catch (err) {
    console.error(err);
    req.session.errorMsg = 'Could not update order status.';
    res.redirect('/admin/orders');
  }
};
