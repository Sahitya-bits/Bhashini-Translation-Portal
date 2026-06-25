import React from 'react';

export default function ActionBar({ onTranslate, onClear, canTranslate, translating }) {
  return (
    <div className="flex gap-3">
      <button
        type="button"
        onClick={onTranslate}
        disabled={!canTranslate || translating}
        className="text-sm font-medium px-5 py-2 rounded-md bg-indiagreen-500 text-white hover:bg-indiagreen-600 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {translating ? 'Translating…' : 'Translate'}
      </button>
      <button
        type="button"
        onClick={onClear}
        className="text-sm font-medium px-5 py-2 rounded-md border border-navy-200 text-navy-600 hover:bg-navy-50"
      >
        Clear
      </button>
    </div>
  );
}
