const express = require('express');
const { createSubmission, listSubmissions } = require('../controllers/submissionController');
const { authenticate } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticate);
router.post('/', asyncHandler(createSubmission));
router.get('/', asyncHandler(listSubmissions));

module.exports = router;
