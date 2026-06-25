import React from 'react';

/**
 * Renders diff parts (from utils/diff.js or the `diff` package directly)
 * with word-level highlighting: added text in green, removed text in red
 * strikethrough, unchanged text in the default colour.
 */
export default function DiffText({ parts }) {
  if (!parts || parts.length === 0) {
    return <span className="text-navy-300 italic">Nothing to compare yet.</span>;
  }

  return (
    <span>
      {parts.map((part, idx) => {
        if (part.added) {
          return (
            <span key={idx} className="diff-added">
              {part.value}
            </span>
          );
        }
        if (part.removed) {
          return (
            <span key={idx} className="diff-removed">
              {part.value}
            </span>
          );
        }
        return <span key={idx}>{part.value}</span>;
      })}
    </span>
  );
}
