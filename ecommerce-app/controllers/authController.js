// controllers/authController.js
// Handles user registration, login, and logout.

const User = require('../models/User');
const Cart = require('../models/Cart');

// GET /auth/register
exports.showRegisterForm = (req, res) => {
  res.render('auth/register', { title: 'Register' });
};

// POST /auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !email || !password || !confirmPassword) {
      req.session.errorMsg = 'All fields are required.';
      return res.redirect('/auth/register');
    }

    if (password !== confirmPassword) {
      req.session.errorMsg = 'Passwords do not match.';
      return res.redirect('/auth/register');
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      req.session.errorMsg = 'An account with that email already exists.';
      return res.redirect('/auth/register');
    }

    const user = await User.create({ name, email, password });

    // Create an empty cart for the new user right away
    await Cart.create({ user: user._id, items: [] });

    req.session.successMsg = 'Registration successful! Please log in.';
    res.redirect('/auth/login');
  } catch (err) {
    console.error(err);
    req.session.errorMsg = 'Something went wrong during registration.';
    res.redirect('/auth/register');
  }
};

// GET /auth/login
exports.showLoginForm = (req, res) => {
  res.render('auth/login', { title: 'Login' });
};

// POST /auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user || !(await user.comparePassword(password))) {
      req.session.errorMsg = 'Invalid email or password.';
      return res.redirect('/auth/login');
    }

    // Store only a safe subset of user info in the session
    req.session.user = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    req.session.successMsg = `Welcome back, ${user.name}!`;

    if (user.role === 'admin') {
      return res.redirect('/admin/dashboard');
    }
    res.redirect('/');
  } catch (err) {
    console.error(err);
    req.session.errorMsg = 'Something went wrong during login.';
    res.redirect('/auth/login');
  }
};

// POST /auth/logout
exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect('/auth/login');
  });
};
