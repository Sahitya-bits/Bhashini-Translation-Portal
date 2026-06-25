const express = require('express');
const { LANGUAGES } = require('../utils/languages');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, (req, res) => {
  res.json({ languages: LANGUAGES });
});

module.exports = router;
