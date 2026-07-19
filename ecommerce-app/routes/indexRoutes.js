// routes/indexRoutes.js
const express = require('express');
const router = express.Router();
const pageController = require('../controllers/pageController');
const { isAuthenticated } = require('../middleware/auth');

router.get('/', pageController.home);
router.get('/dashboard', isAuthenticated, pageController.dashboard);

module.exports = router;
