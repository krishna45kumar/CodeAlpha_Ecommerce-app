// controllers/orderController.js
// Handles checkout (turning a cart into an order) and viewing order history.

const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');

// GET /orders/checkout
exports.showCheckout = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.session.user.id }).populate(
      'items.product'
    );

    if (!cart || cart.items.length === 0) {
      req.session.errorMsg = 'Your cart is empty.';
      return res.redirect('/cart');
    }

    const total = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    res.render('orders/checkout', { title: 'Checkout', cart, total });
  } catch (err) {
    console.error(err);
    req.session.errorMsg = 'Could not load checkout page.';
    res.redirect('/cart');
  }
};

// POST /orders/checkout
exports.placeOrder = async (req, res) => {
  try {
    const { shippingAddress, phone, paymentMethod } = req.body;
    const cart = await Cart.findOne({ user: req.session.user.id }).populate(
      'items.product'
    );

    if (!cart || cart.items.length === 0) {
      req.session.errorMsg = 'Your cart is empty.';
      return res.redirect('/cart');
    }

    if (!shippingAddress || !phone) {
      req.session.errorMsg = 'Shipping address and phone are required.';
      return res.redirect('/orders/checkout');
    }

    // Validate stock and build order item snapshots
    const orderItems = [];
    for (const item of cart.items) {
      if (!item.product) continue;
      if (item.product.stock < item.quantity) {
        req.session.errorMsg = `Not enough stock for ${item.product.name}.`;
        return res.redirect('/cart');
      }
      orderItems.push({
        product: item.product._id,
        name: item.product.name,
        price: item.price,
        quantity: item.quantity,
      });
    }

    const totalAmount = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const order = await Order.create({
      user: req.session.user.id,
      items: orderItems,
      totalAmount,
      shippingAddress,
      phone,
      paymentMethod: paymentMethod || 'COD',
    });

    // Decrement stock for each purchased product
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    // Empty the cart after successful order
    cart.items = [];
    await cart.save();

    req.session.successMsg = 'Order placed successfully!';
    res.redirect(`/orders/${order._id}`);
  } catch (err) {
    console.error(err);
    req.session.errorMsg = 'Could not place order.';
    res.redirect('/orders/checkout');
  }
};

// GET /orders  (order history for logged-in user)
exports.orderHistory = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.session.user.id }).sort({
      createdAt: -1,
    });
    res.render('orders/history', { title: 'Your Orders', orders });
  } catch (err) {
    console.error(err);
    req.session.errorMsg = 'Could not load order history.';
    res.redirect('/');
  }
};

// GET /orders/:id  (single order detail - only owner or admin can view)
exports.showOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      req.session.errorMsg = 'Order not found.';
      return res.redirect('/orders');
    }

    const isOwner = order.user.toString() === req.session.user.id;
    const isAdmin = req.session.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      req.session.errorMsg = 'You are not authorized to view this order.';
      return res.redirect('/orders');
    }

    res.render('orders/details', { title: 'Order Details', order });
  } catch (err) {
    console.error(err);
    req.session.errorMsg = 'Order not found.';
    res.redirect('/orders');
  }
};
