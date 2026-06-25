import { diffWords } from 'diff';

/**
 * Computes a word-level diff between the original MT output and the
 * expert's current correction. Returns the raw diff parts plus a count of
 * edited words, used for the "N edits" badge above the MT Output panel.
 */
export function computeDiff(mtOutput, correction) {
  const parts = diffWords(mtOutput || '', correction || '');
  let editCount = 0;
  for (const part of parts) {
    if (part.added || part.removed) {
      editCount += part.value.trim().split(/\s+/).filter(Boolean).length;
    }
  }
  return { parts, editCount };
}
