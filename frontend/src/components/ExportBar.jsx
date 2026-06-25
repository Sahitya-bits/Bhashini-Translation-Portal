import React from 'react';

export default function ExportBar({ sourceLanguage, targetLanguage, onExportJSON, onExportCSV }) {
  return (
    <div className="bg-white border border-navy-100 rounded-lg shadow-card px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-xs font-semibold tracking-wide text-navy-500 uppercase">Export submissions</h2>
        <p className="text-xs text-navy-400 mt-0.5">
          Pair {sourceLanguage?.toUpperCase()} → {targetLanguage?.toUpperCase()} · JSON export is a .zip with
          params.json + data.json
        </p>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onExportJSON}
          className="text-sm font-medium px-4 py-1.5 rounded-md border border-navy-200 text-navy-600 hover:bg-navy-50"
        >
          ↓ Export JSON
        </button>
        <button
          type="button"
          onClick={onExportCSV}
          className="text-sm font-medium px-4 py-1.5 rounded-md bg-indiagreen-500 text-white hover:bg-indiagreen-600"
        >
          Export CSV
        </button>
      </div>
    </div>
  );
}
