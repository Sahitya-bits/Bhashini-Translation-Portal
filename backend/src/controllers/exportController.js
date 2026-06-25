const archiver = require('archiver');
const DatasetParams = require('../models/DatasetParams');
const DatasetRecord = require('../models/DatasetRecord');
const { toCSV } = require('../utils/csv');
const { buildParamsJSON, buildDataJSON } = require('../utils/ulcaFormat');

async function resolveDatasetParams(req) {
  const { sourceLanguage, targetLanguage, expertId } = req.query;

  if (!sourceLanguage || !targetLanguage) {
    return { error: 'sourceLanguage and targetLanguage query params are required.' };
  }

  const expert = req.user.role === 'admin' && expertId ? expertId : req.user._id;

  const datasetParams = await DatasetParams.findOne({
    expert,
    'sourceLanguage.code': sourceLanguage,
    'targetLanguage.code': targetLanguage,
  });

  if (!datasetParams) {
    return { error: 'No dataset found for that expert and language pair.' };
  }

  return { datasetParams };
}

/**
 * GET /api/export/zip?sourceLanguage=&targetLanguage=
 *
 * Downloads a .zip containing exactly two files - params.json and
 * data.json - matching the lang-experts/<Name>/<src>-<tgt>/ folder this
 * dataset lives in conceptually. data.json always reflects every
 * submission ever made for this expert+pair, not just the current
 * session, since all of it lives under the same DatasetParams document.
 */
async function exportZip(req, res) {
  const { datasetParams, error } = await resolveDatasetParams(req);
  if (error) return res.status(404).json({ message: error });

  const records = await DatasetRecord.find({ datasetParams: datasetParams._id })
    .sort({ submittedAt: 1 })
    .lean();

  const paramsJson = buildParamsJSON(datasetParams);
  const dataJson = buildDataJSON(records);

  const zipFilename = `${datasetParams.datasetName}.zip`;
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="${zipFilename}"`);

  const archive = archiver('zip', { zlib: { level: 9 } });
  archive.on('error', (err) => {
    // Headers are likely already sent by the time archiver can fail
    // mid-stream, so just end the response rather than trying to send JSON.
    console.error('[export] zip stream error:', err);
    res.end();
  });

  archive.pipe(res);
  archive.append(JSON.stringify(paramsJson, null, 2), { name: 'params.json' });
  archive.append(JSON.stringify(dataJson, null, 2), { name: 'data.json' });
  await archive.finalize();
}

async function exportCSV(req, res) {
  const { datasetParams, error } = await resolveDatasetParams(req);
  if (error) return res.status(404).json({ message: error });

  const records = await DatasetRecord.find({ datasetParams: datasetParams._id })
    .sort({ submittedAt: 1 })
    .lean();

  const columns = [
    'sourceText',
    'machineTranslation',
    'expertCorrectedTranslation',
    'remarks',
    'editedWordCount',
    'status',
    'submittedAt',
  ];

  const rows = records.map((r) => ({
    sourceText: r.sourceText,
    machineTranslation: r.mtOutput,
    expertCorrectedTranslation: r.correctedTranslation,
    remarks: r.remarks,
    editedWordCount: r.editedWordCount,
    status: r.status,
    submittedAt: r.submittedAt instanceof Date ? r.submittedAt.toISOString() : r.submittedAt,
  }));

  const csv = toCSV(rows, columns);
  const filename = `${datasetParams.datasetName}.csv`;
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(csv);
}

async function listMyDatasets(req, res) {
  const filter = req.user.role === 'admin' ? {} : { expert: req.user._id };
  const datasets = await DatasetParams.find(filter).sort({ updatedOn: -1 }).lean();
  res.json({ datasets });
}

module.exports = { exportZip, exportCSV, listMyDatasets };
