const path = require('path');
const Task = require('../models/Task');
const User = require('../models/User');
const { getLanguage, isValidLanguageCode } = require('../utils/languages');
const { extractTextFromUpload } = require('../utils/fileTextExtractor');
const { buildTaskDocx } = require('../utils/docxGenerator');

function parseExpertIds(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // not JSON - fall through to comma-split
    }
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

/**
 * POST /api/admin/tasks (multipart/form-data)
 * Fields: file, sourceLanguage, targetLanguage, instruction, title?, expertIds
 *
 * Creates one Task per selected expert, all sharing the same source text,
 * instruction, and language pair extracted from the single uploaded file.
 * Selecting every currently-registered expert is exactly how an admin
 * broadcasts the same task to everyone on the roster at once.
 */
async function createTasks(req, res) {
  const { sourceLanguage, targetLanguage, instruction, title } = req.body;
  const expertIds = parseExpertIds(req.body.expertIds);

  if (!isValidLanguageCode(sourceLanguage) || !isValidLanguageCode(targetLanguage)) {
    return res.status(400).json({ message: 'Invalid source or target language code.' });
  }
  if (expertIds.length === 0) {
    return res.status(400).json({ message: 'Select at least one expert to assign this task to.' });
  }

  const experts = await User.find({ _id: { $in: expertIds }, role: 'expert', isActive: true });
  if (experts.length === 0) {
    return res.status(400).json({ message: 'None of the selected experts could be found.' });
  }

  const sourceText = await extractTextFromUpload(req.file);
  const src = getLanguage(sourceLanguage);
  const tgt = getLanguage(targetLanguage);
  const baseTitle = (title && title.trim()) || path.parse(req.file.originalname || 'Task').name;

  const tasks = await Task.insertMany(
    experts.map((expert) => ({
      expert: expert._id,
      assignedBy: req.user._id,
      title: baseTitle,
      instruction: instruction || '',
      sourceLanguage: { code: src.code, name: src.name },
      targetLanguage: { code: tgt.code, name: tgt.name },
      sourceText,
      originalFilename: req.file.originalname || '',
    }))
  );

  res.status(201).json({
    message: `Task assigned to ${tasks.length} expert${tasks.length === 1 ? '' : 's'}.`,
    tasks,
  });
}

async function listAdminTasks(req, res) {
  const { expertId, status } = req.query;
  const filter = {};
  if (expertId) filter.expert = expertId;
  if (status) filter.status = status;

  const tasks = await Task.find(filter)
    .populate('expert', 'name email folderName')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ tasks });
}

async function cancelTask(req, res) {
  const { id } = req.params;
  const task = await Task.findById(id);
  if (!task) return res.status(404).json({ message: 'Task not found.' });
  if (task.status !== 'pending') {
    return res.status(400).json({ message: 'Only pending tasks can be cancelled.' });
  }
  await task.deleteOne();
  res.json({ message: 'Task cancelled.' });
}

/**
 * GET /api/tasks - the expert's own assigned-tasks list + progress stats.
 */
async function listMyTasks(req, res) {
  const tasks = await Task.find({ expert: req.user._id }).sort({ createdAt: -1 }).lean();

  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'completed').length;

  res.json({
    tasks,
    stats: {
      total,
      completed,
      pending: total - completed,
      percentComplete: total === 0 ? 0 : Math.round((completed / total) * 100),
    },
  });
}

async function getTask(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found.' });

  const isOwner = task.expert.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'You do not have access to this task.' });
  }

  res.json({ task });
}

/**
 * GET /api/tasks/:id/download?format=txt|docx
 */
async function downloadTask(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found.' });

  const isOwner = task.expert.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'You do not have access to this task.' });
  }

  const format = (req.query.format || 'txt').toLowerCase();
  const safeTitle = task.title.replace(/[^\w\- ]+/g, '').trim() || 'task';

  if (format === 'docx') {
    const buffer = await buildTaskDocx(task);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="${safeTitle}.docx"`);
    return res.send(buffer);
  }

  if (format === 'txt') {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${safeTitle}.txt"`);
    return res.send(task.sourceText);
  }

  return res.status(400).json({ message: 'format must be "txt" or "docx".' });
}

module.exports = {
  createTasks,
  listAdminTasks,
  cancelTask,
  listMyTasks,
  getTask,
  downloadTask,
};
