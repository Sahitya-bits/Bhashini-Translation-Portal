const { diffWords } = require('diff');

/**
 * Computes a word-level diff between the raw MT output and the expert's
 * corrected translation.
 *
 * Returns:
 *  - parts: the raw diff parts from the `diff` library (each part has
 *    { value, added, removed }), useful if a client ever wants the
 *    structured version instead of re-diffing on the frontend.
 *  - editedWordCount: number of words touched (added + removed), used as a
 *    quick "how much did the expert change" signal in the Submission Log.
 *  - status: 'edited' if anything changed, otherwise 'no-edit'.
 */
function computeWordDiff(mtOutput, correctedTranslation) {
  const a = mtOutput || '';
  const b = correctedTranslation || '';

  const parts = diffWords(a, b);

  let editedWordCount = 0;
  for (const part of parts) {
    if (part.added || part.removed) {
      const words = part.value.trim().split(/\s+/).filter(Boolean);
      editedWordCount += words.length;
    }
  }

  return {
    parts,
    editedWordCount,
    status: editedWordCount > 0 ? 'edited' : 'no-edit',
  };
}

module.exports = { computeWordDiff };
