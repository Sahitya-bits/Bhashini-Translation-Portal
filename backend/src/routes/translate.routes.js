const express = require('express');
const { translateText } = require('../controllers/translateController');
const { authenticate } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.post('/', authenticate, asyncHandler(translateText));

module.exports = router;
