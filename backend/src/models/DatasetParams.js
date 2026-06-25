const mongoose = require('mongoose');

const languageSubSchema = new mongoose.Schema(
  {
    code: { type: String, required: true },
    name: { type: String, required: true },
  },
  { _id: false }
);

/**
 * One document per (expert, sourceLanguage, targetLanguage) combination -
 * the database equivalent of:
 *   lang-experts/<FolderName>/<src>-<tgt>/params.json
 *
 * Every expert can pick up new language pairs at any time; the first time
 * they submit a segment for a given pair, a DatasetParams document is
 * created for it (see submissionController.findOrCreateDatasetParams). If
 * they come back to that same pair later - even much later - the existing
 * document is reused and its DatasetRecord children just keep growing, so
 * there is always exactly one params.json / data.json per expert per pair.
 *
 * Field names follow ULCA's (Bhashini's) parallel-corpus dataset contract
 * (github.com/bhashini-dibd/ulca/tree/master/specs) so the exported
 * params.json matches what ULCA expects from a parallel-corpus submission.
 */
const datasetParamsSchema = new mongoose.Schema(
  {
    expert: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    folderName: { type: String, required: true }, // e.g. "Rahul_Sharma"

    datasetName: { type: String, required: true }, // e.g. "Rahul_Sharma_en-hi"
    datasetType: { type: String, default: 'parallel-corpus' },

    sourceLanguage: { type: languageSubSchema, required: true },
    targetLanguage: { type: languageSubSchema, required: true },

    domain: { type: [String], default: ['general'] },
    license: { type: String, default: 'CC-0' },

    submitter: {
      name: { type: String, required: true },
      email: { type: String, required: true },
    },

    collectionMethod: {
      collectionDescription: {
        type: [String],
        default: ['human-post-edited-machine-translation'],
      },
      collectionDetails: {
        platform: { type: String, default: 'Bhashini Translation Portal' },
        translationProvider: { type: String, default: 'mock' },
      },
    },

    recordCount: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: 'createdOn', updatedAt: 'updatedOn' } }
);

datasetParamsSchema.index(
  { expert: 1, 'sourceLanguage.code': 1, 'targetLanguage.code': 1 },
  { unique: true }
);

module.exports = mongoose.model('DatasetParams', datasetParamsSchema);
