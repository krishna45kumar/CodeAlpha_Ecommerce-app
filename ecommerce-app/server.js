// server.js
// Application entry point: sets up Express, middleware, view engine,
// session/auth, static files, and mounts all route modules (MVC "wiring").

require('dotenv').config();
const express = require('express');
const path = require('path');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const methodOverride = require('method-override');
const expressLayouts = require('express-ejs-layouts');

const connectDB = require('./config/db');
const { setLocals } = require('./middleware/auth');

// Route modules
const indexRoutes = require('./routes/indexRoutes');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// ---------- Database ----------
connectDB();

// ---------- View Engine (EJS + layouts) ----------
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout'); // views/layout.ejs is the master template

// ---------- Core Middleware ----------
app.use(express.urlencoded({ extended: true })); // parse HTML form submissions
app.use(express.json()); // parse JSON bodies (useful for any fetch/AJAX calls)
app.use(methodOverride('_method')); // supports PUT/DELETE from HTML forms via ?_method=PUT

// Serve static assets (CSS, client JS, and uploaded product images)
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ---------- Sessions (stored in MongoDB so they persist across restarts) ----------
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev_secret_change_me',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
    cookie: {
      maxAge: 1000 * 60 * 60 * 24, // 1 day
      httpOnly: true,
    },
  })
);

// Make currentUser + flash-style messages available in every view
app.use(setLocals);

// ---------- Routes ----------
app.use('/', indexRoutes);
app.use('/auth', authRoutes);
app.use('/products', productRoutes);
app.use('/cart', cartRoutes);
app.use('/orders', orderRoutes);
app.use('/admin', adminRoutes);

// ---------- 404 handler ----------
app.use((req, res) => {
  res.status(404).render('404', { title: 'Page Not Found' });
});

// ---------- Global error handler ----------
app.use((err, req, res, next) => {
  console.error(err.stack);
  req.session.errorMsg = err.message || 'Something went wrong.';
  res.redirect('back');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
