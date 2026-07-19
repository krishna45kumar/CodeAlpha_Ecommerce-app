// routes/cartRoutes.js
const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { isAuthenticated } = require('../middleware/auth');

router.use(isAuthenticated); // all cart routes require login

router.get('/', cartController.viewCart);
router.post('/add/:productId', cartController.addToCart);
router.post('/update/:productId', cartController.updateCartItem);
router.post('/remove/:productId', cartController.removeFromCart);

module.exports = router;
