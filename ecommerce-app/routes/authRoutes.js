// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { isGuest } = require('../middleware/auth');

router.get('/register', isGuest, authController.showRegisterForm);
router.post('/register', isGuest, authController.register);

router.get('/login', isGuest, authController.showLoginForm);
router.post('/login', isGuest, authController.login);

router.post('/logout', authController.logout);

module.exports = router;
