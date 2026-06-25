const express = require('express');
const rateLimit = require('express-rate-limit');
const { login, me, changePassword } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: 'Too many login attempts. Please try again later.' },
});

router.post('/login', loginLimiter, asyncHandler(login));
router.get('/me', authenticate, asyncHandler(me));
router.post('/change-password', authenticate, asyncHandler(changePassword));

module.exports = router;
