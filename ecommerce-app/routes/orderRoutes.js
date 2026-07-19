// routes/orderRoutes.js
const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { isAuthenticated } = require('../middleware/auth');

router.use(isAuthenticated); // all order routes require login

router.get('/checkout', orderController.showCheckout);
router.post('/checkout', orderController.placeOrder);
router.get('/', orderController.orderHistory);
router.get('/:id', orderController.showOrder);

module.exports = router;
