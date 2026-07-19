// controllers/cartController.js
// Manages the logged-in user's shopping cart (stored in MongoDB, one per user).

const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Helper: always fetch (or lazily create) a user's cart, populated with product data
async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
}

// GET /cart
exports.viewCart = async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.session.user.id);

    // Filter out any items whose product was deleted by admin
    cart.items = cart.items.filter((item) => item.product);

    const total = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    res.render('cart/cart', { title: 'Your Cart', cart, total });
  } catch (err) {
    console.error(err);
    req.session.errorMsg = 'Could not load your cart.';
    res.redirect('/');
  }
};

// POST /cart/add/:productId
exports.addToCart = async (req, res) => {
  try {
    const { productId } = req.params;
    const quantity = Math.max(1, parseInt(req.body.quantity, 10) || 1);

    const product = await Product.findById(productId);
    if (!product) {
      req.session.errorMsg = 'Product not found.';
      return res.redirect('/products');
    }

    const cart = await getOrCreateCart(req.session.user.id);
    const existingItem = cart.items.find(
      (item) => item.product._id
        ? item.product._id.toString() === productId
        : item.product.toString() === productId
    );

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({ product: product._id, quantity, price: product.price });
    }

    await cart.save();
    req.session.successMsg = `${product.name} added to cart.`;
    res.redirect('/cart');
  } catch (err) {
    console.error(err);
    req.session.errorMsg = 'Could not add item to cart.';
    res.redirect('/products');
  }
};

// POST /cart/update/:productId
exports.updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const quantity = parseInt(req.body.quantity, 10);

    const cart = await Cart.findOne({ user: req.session.user.id });
    if (!cart) return res.redirect('/cart');

    const item = cart.items.find((i) => i.product.toString() === productId);
    if (item) {
      if (quantity <= 0) {
        cart.items = cart.items.filter((i) => i.product.toString() !== productId);
      } else {
        item.quantity = quantity;
      }
      await cart.save();
    }

    res.redirect('/cart');
  } catch (err) {
    console.error(err);
    req.session.errorMsg = 'Could not update cart.';
    res.redirect('/cart');
  }
};

// POST /cart/remove/:productId
exports.removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;
    const cart = await Cart.findOne({ user: req.session.user.id });
    if (cart) {
      cart.items = cart.items.filter((i) => i.product.toString() !== productId);
      await cart.save();
    }
    req.session.successMsg = 'Item removed from cart.';
    res.redirect('/cart');
  } catch (err) {
    console.error(err);
    req.session.errorMsg = 'Could not remove item.';
    res.redirect('/cart');
  }
};
