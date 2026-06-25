const express = require('express');
const { exportZip, exportCSV, listMyDatasets } = require('../controllers/exportController');
const { authenticate } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticate);
router.get('/datasets', asyncHandler(listMyDatasets));
router.get('/zip', asyncHandler(exportZip));
router.get('/csv', asyncHandler(exportCSV));

module.exports = router;
