import React, { useState } from 'react';
import DiffText from './DiffText';
import { computeDiff } from '../utils/diff';

export default function MTOutputPanel({ mtOutput, correction, loading, onUseAsBase }) {
  const [showDiff, setShowDiff] = useState(true);
  const { parts, editCount } = computeDiff(mtOutput, correction);
  const hasContent = Boolean(mtOutput);

  return (
    <section className="bg-white border border-navy-100 rounded-lg shadow-card flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-navy-100 gap-3 flex-wrap">
        <h2 className="text-xs font-semibold tracking-wide text-navy-500 uppercase">Machine Translation</h2>
        <div className="flex items-center gap-3 text-xs text-navy-500">
          {hasContent && (
            <>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-diffadd-text" /> added
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-diffrem-text" /> removed
              </span>
              <span className="text-navy-400">{editCount} edit{editCount === 1 ? '' : 's'}</span>
              <button
                type="button"
                onClick={() => setShowDiff((s) => !s)}
                className="font-medium text-navy-600 hover:text-navy-800 underline-offset-2 hover:underline"
              >
                {showDiff ? 'hide diff' : 'show diff'}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex-1 p-4 text-sm leading-relaxed min-h-[140px]">
        {loading ? (
          <p className="text-navy-400 italic">Calling Bhashini Inference API…</p>
        ) : !hasContent ? (
          <p className="text-navy-300 italic">
            Machine translation output will appear here after you click Translate.
          </p>
        ) : showDiff ? (
          <DiffText parts={parts} />
        ) : (
          <p className="whitespace-pre-wrap">{mtOutput}</p>
        )}
      </div>

      {hasContent && (
        <div className="px-4 py-2 border-t border-navy-100 text-right">
          <button
            type="button"
            onClick={onUseAsBase}
            className="text-xs font-medium text-indiagreen-600 hover:text-indiagreen-700 hover:underline"
          >
            use as base for editing
          </button>
        </div>
      )}
    </section>
  );
}
