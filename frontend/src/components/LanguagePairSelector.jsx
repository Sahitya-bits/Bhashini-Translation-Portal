import React from 'react';

export default function LanguagePairSelector({
  languages,
  sourceLanguage,
  targetLanguage,
  onChangeSource,
  onChangeTarget,
  onSwap,
  disabled,
}) {
  return (
    <div className="bg-white border border-navy-100 rounded-lg shadow-card px-4 sm:px-6 py-4 flex flex-wrap items-end gap-4">
      <div className="flex-1 min-w-[180px]">
        <label className="block text-xs font-semibold tracking-wide text-navy-400 uppercase mb-1">
          Source language
        </label>
        <select
          value={sourceLanguage}
          onChange={(e) => onChangeSource(e.target.value)}
          disabled={disabled}
          className="w-full border border-navy-200 rounded-md px-3 py-2 text-sm text-navy-800 bg-white focus:border-navy-500 disabled:bg-navy-50 disabled:text-navy-400"
        >
          {languages.map((l) => (
            <option key={l.code} value={l.code}>
              {l.name} ({l.code})
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={onSwap}
        disabled={disabled}
        title="Swap source and target"
        aria-label="Swap source and target languages"
        className="h-9 w-9 mb-0.5 rounded-md border border-navy-200 text-navy-500 hover:bg-navy-50 flex items-center justify-center disabled:opacity-40"
      >
        ⇄
      </button>

      <div className="flex-1 min-w-[180px]">
        <label className="block text-xs font-semibold tracking-wide text-navy-400 uppercase mb-1">
          Target language
        </label>
        <select
          value={targetLanguage}
          onChange={(e) => onChangeTarget(e.target.value)}
          disabled={disabled}
          className="w-full border border-navy-200 rounded-md px-3 py-2 text-sm text-navy-800 bg-white focus:border-navy-500 disabled:bg-navy-50 disabled:text-navy-400"
        >
          {languages.map((l) => (
            <option key={l.code} value={l.code}>
              {l.name} ({l.code})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
