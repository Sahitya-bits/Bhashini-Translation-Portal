const DatasetParams = require('../models/DatasetParams');
const DatasetRecord = require('../models/DatasetRecord');
const Task = require('../models/Task');
const { computeWordDiff } = require('../services/diffService');
const { getLanguage, isValidLanguageCode } = require('../utils/languages');

async function findOrCreateDatasetParams(user, sourceLanguage, targetLanguage) {
  // One params.json (DatasetParams doc) per expert per language pair. If the
  // expert already worked this pair before - even a long time ago - this
  // finds that same document again, so new submissions accumulate into the
  // same dataset instead of starting a fresh one.
  const existing = await DatasetParams.findOne({
    expert: user._id,
    'sourceLanguage.code': sourceLanguage,
    'targetLanguage.code': targetLanguage,
  });
  if (existing) return existing;

  const src = getLanguage(sourceLanguage);
  const tgt = getLanguage(targetLanguage);

  return DatasetParams.create({
    expert: user._id,
    folderName: user.folderName,
    sourceLanguage: { code: src.code, name: src.name },
    targetLanguage: { code: tgt.code, name: tgt.name },
    datasetName: `${user.folderName}_${src.code}-${tgt.code}`,
    submitter: { name: user.name, email: user.email },
    collectionMethod: {
      collectionDetails: {
        translationProvider: (process.env.TRANSLATION_PROVIDER || 'mock').toLowerCase(),
      },
    },
  });
}

async function createSubmission(req, res) {
  const { sourceLanguage, targetLanguage, sourceText, mtOutput, correctedTranslation, remarks, taskId } =
    req.body;

  if (!isValidLanguageCode(sourceLanguage) || !isValidLanguageCode(targetLanguage)) {
    return res.status(400).json({ message: 'Invalid source or target language code.' });
  }
  if (!sourceText || !sourceText.trim()) {
    return res.status(400).json({ message: 'Source text is required.' });
  }
  if (!correctedTranslation || !correctedTranslation.trim()) {
    return res.status(400).json({ message: 'Expert correction is required before submitting.' });
  }

  let task = null;
  if (taskId) {
    task = await Task.findById(taskId);
    if (!task || task.expert.toString() !== req.user._id.toString()) {
      return res.status(404).json({ message: 'Task not found.' });
    }
    if (task.status === 'completed') {
      return res.status(400).json({ message: 'This task has already been marked complete.' });
    }
  }

  const datasetParams = await findOrCreateDatasetParams(req.user, sourceLanguage, targetLanguage);
  const { editedWordCount, status } = computeWordDiff(mtOutput || '', correctedTranslation);

  const record = await DatasetRecord.create({
    datasetParams: datasetParams._id,
    expert: req.user._id,
    folderName: req.user.folderName,
    sourceLanguage: datasetParams.sourceLanguage,
    targetLanguage: datasetParams.targetLanguage,
    sourceText,
    mtOutput: mtOutput || '',
    correctedTranslation,
    remarks: remarks || '',
    editedWordCount,
    status,
  });

  datasetParams.recordCount += 1;
  await datasetParams.save();

  if (task) {
    task.status = 'completed';
    task.submission = record._id;
    task.completedAt = new Date();
    await task.save();
  }

  res.status(201).json({ record, task });
}

async function listSubmissions(req, res) {
  const { sourceLanguage, targetLanguage, limit, expertId } = req.query;

  const filter = {};

  // Experts only ever see their own submissions. Admins may pass expertId
  // to inspect a specific expert's log; omitting it returns everyone's.
  if (req.user.role === 'admin') {
    if (expertId) filter.expert = expertId;
  } else {
    filter.expert = req.user._id;
  }

  if (sourceLanguage) filter['sourceLanguage.code'] = sourceLanguage;
  if (targetLanguage) filter['targetLanguage.code'] = targetLanguage;

  const records = await DatasetRecord.find(filter)
    .sort({ submittedAt: -1 })
    .limit(Math.min(parseInt(limit, 10) || 50, 200))
    .lean();

  res.json({ records });
}

module.exports = { createSubmission, listSubmissions, findOrCreateDatasetParams };
