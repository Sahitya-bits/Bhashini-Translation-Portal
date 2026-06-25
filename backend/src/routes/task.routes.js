const express = require('express');
const { listMyTasks, getTask, downloadTask } = require('../controllers/taskController');
const { authenticate } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticate);

router.get('/', asyncHandler(listMyTasks));
router.get('/:id', asyncHandler(getTask));
router.get('/:id/download', asyncHandler(downloadTask));

module.exports = router;
