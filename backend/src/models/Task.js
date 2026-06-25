const mongoose = require('mongoose');

const languageSubSchema = new mongoose.Schema(
  {
    code: { type: String, required: true },
    name: { type: String, required: true },
  },
  { _id: false }
);

/**
 * A task is a piece of work an admin hands to one expert: a chunk of
 * source-language text (extracted from an uploaded .txt/.docx) plus an
 * instruction (e.g. "Convert English to Gujarati"). The expert works it
 * in the Workspace; once they submit a correction against it, the task is
 * marked complete and linked to the resulting DatasetRecord.
 */
const taskSchema = new mongoose.Schema(
  {
    expert: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    title: { type: String, required: true },
    instruction: { type: String, default: '' },

    sourceLanguage: { type: languageSubSchema, required: true },
    targetLanguage: { type: languageSubSchema, required: true },

    sourceText: { type: String, required: true },
    originalFilename: { type: String, default: '' },

    status: {
      type: String,
      enum: ['pending', 'completed'],
      default: 'pending',
    },

    submission: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DatasetRecord',
      default: null,
    },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

taskSchema.index({ expert: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('Task', taskSchema);
