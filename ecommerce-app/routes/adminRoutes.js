// routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAuthenticated, isAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(isAuthenticated, isAdmin); // all admin routes require admin login

router.get('/dashboard', adminController.dashboard);

// Products
router.get('/products', adminController.listProducts);
router.get('/products/new', adminController.showNewProductForm);
router.post('/products', upload.single('image'), adminController.createProduct);
router.get('/products/:id/edit', adminController.showEditProductForm);
router.put('/products/:id', upload.single('image'), adminController.updateProduct);
router.delete('/products/:id', adminController.deleteProduct);

// Users
router.get('/users', adminController.listUsers);
router.delete('/users/:id', adminController.deleteUser);

// Orders
router.get('/orders', adminController.listOrders);
router.put('/orders/:id/status', adminController.updateOrderStatus);

module.exports = router;
