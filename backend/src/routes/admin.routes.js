const express = require('express');
const {
  createExpert,
  listExperts,
  updateExpert,
  resetExpertPassword,
  deleteExpert,
  overview,
} = require('../controllers/adminController');
const { createTasks, listAdminTasks, cancelTask } = require('../controllers/taskController');
const { authenticate, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticate, requireRole('admin'));

router.get('/overview', asyncHandler(overview));
router.get('/experts', asyncHandler(listExperts));
router.post('/experts', asyncHandler(createExpert));
router.patch('/experts/:id', asyncHandler(updateExpert));
router.post('/experts/:id/reset-password', asyncHandler(resetExpertPassword));
router.delete('/experts/:id', asyncHandler(deleteExpert));

router.get('/tasks', asyncHandler(listAdminTasks));
router.post('/tasks', upload.single('file'), asyncHandler(createTasks));
router.delete('/tasks/:id', asyncHandler(cancelTask));

module.exports = router;
