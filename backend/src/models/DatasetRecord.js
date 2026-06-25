const mongoose = require('mongoose');

const languageSubSchema = new mongoose.Schema(
  {
    code: { type: String, required: true },
    name: { type: String, required: true },
  },
  { _id: false }
);

/**
 * One document per submitted segment. Together, all DatasetRecord documents
 * that share a datasetParams reference are the database equivalent of that
 * language pair's `data.json` file. They are stored individually (rather
 * than as one giant array on the params document) so a single dataset can
 * grow indefinitely without hitting MongoDB's 16MB document size limit, and
 * so the Submission Log / exports can page and filter efficiently.
 */
const datasetRecordSchema = new mongoose.Schema(
  {
    datasetParams: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DatasetParams',
      required: true,
    },
    expert: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    folderName: { type: String, required: true },

    sourceLanguage: { type: languageSubSchema, required: true },
    targetLanguage: { type: languageSubSchema, required: true },

    sourceText: { type: String, required: true },
    mtOutput: { type: String, default: '' },
    correctedTranslation: { type: String, required: true },
    remarks: { type: String, default: '' },

    // Word-level edit distance between mtOutput and correctedTranslation,
    // computed at submission time so the Submission Log can show an
    // "edited" / "no edit" badge without recomputing the diff every time.
    editedWordCount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['edited', 'no-edit'],
      default: 'no-edit',
    },
  },
  { timestamps: { createdAt: 'submittedAt', updatedAt: false } }
);

datasetRecordSchema.index({ datasetParams: 1, submittedAt: -1 });
datasetRecordSchema.index({ expert: 1, 'sourceLanguage.code': 1, 'targetLanguage.code': 1 });

module.exports = mongoose.model('DatasetRecord', datasetRecordSchema);
