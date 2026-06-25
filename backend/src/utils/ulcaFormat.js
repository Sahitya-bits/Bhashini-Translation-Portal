/**
 * Shapes our internal DatasetParams / DatasetRecord documents into the
 * params.json / data.json structure ULCA (Bhashini's dataset standard)
 * expects for a "parallel-corpus" submission - see
 * github.com/bhashini-dibd/ulca/tree/master/specs for the reference
 * contract this mirrors:
 *
 *   params.json: { datasetName, datasetType, languages: { sourceLanguage,
 *     targetLanguage }, domain, license, submitter, collectionMethod, ... }
 *
 *   data.json: an array of { sourceText, targetText, collectionMethod }
 *     records, one per sentence pair.
 *
 * `targetText` is the expert's final corrected translation - the actual
 * ground-truth parallel-corpus value. The original machine translation,
 * expert remarks, and edit stats are kept too, nested under
 * collectionMethod.collectionDetails on each record (ULCA's own examples
 * use that same nested slot for record-level extras like alignment score).
 */

function buildParamsJSON(datasetParams) {
  return {
    datasetName: datasetParams.datasetName,
    datasetType: datasetParams.datasetType || 'parallel-corpus',
    languages: {
      sourceLanguage: datasetParams.sourceLanguage.code,
      targetLanguage: datasetParams.targetLanguage.code,
    },
    domain: datasetParams.domain,
    license: datasetParams.license,
    submitter: {
      name: datasetParams.submitter.name,
      oauthId: {
        oauthId: datasetParams.submitter.email,
        provider: datasetParams.submitter.email.split('@')[1] || '',
      },
    },
    collectionMethod: {
      collectionDescription: datasetParams.collectionMethod.collectionDescription,
      collectionDetails: datasetParams.collectionMethod.collectionDetails,
    },
    recordCount: datasetParams.recordCount,
    createdOn: datasetParams.createdOn,
    updatedOn: datasetParams.updatedOn,
  };
}

function buildDataJSON(records) {
  return records.map((r) => ({
    sourceText: r.sourceText,
    targetText: r.correctedTranslation,
    collectionMethod: {
      collectionDetails: {
        machineTranslation: r.mtOutput,
        remarks: r.remarks,
        editedWordCount: r.editedWordCount,
        status: r.status,
        submittedAt: r.submittedAt,
      },
    },
  }));
}

module.exports = { buildParamsJSON, buildDataJSON };
