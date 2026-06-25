import React from 'react';

export default function RemarksBar({ value, onChange, onSubmit, canSubmit, submitting }) {
  return (
    <div className="bg-white border border-navy-100 rounded-lg shadow-card px-4 sm:px-6 py-3 flex flex-wrap items-center gap-3">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={'Expert note (optional): e.g. "domain mismatch in paragraph 2"'}
        className="flex-1 min-w-[200px] border border-navy-200 rounded-md px-3 py-2 text-sm text-navy-800 placeholder:text-navy-300 focus:border-navy-500"
      />
      <button
        type="button"
        onClick={onSubmit}
        disabled={!canSubmit || submitting}
        className="text-sm font-medium px-5 py-2 rounded-md bg-navy-700 text-white hover:bg-navy-800 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
      >
        {submitting ? 'Submitting…' : 'Submit correction'}
      </button>
    </div>
  );
}
