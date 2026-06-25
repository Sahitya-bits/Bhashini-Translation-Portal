import React from 'react';

export default function CorrectionPanel({ value, onChange, edited }) {
  return (
    <section className="bg-white border border-navy-100 rounded-lg shadow-card flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-navy-100">
        <h2 className="text-xs font-semibold tracking-wide text-navy-500 uppercase">Expert Correction</h2>
        <span
          className={`text-xs font-medium px-2 py-0.5 rounded-full ${
            edited ? 'bg-indiagreen-500/10 text-indiagreen-600' : 'bg-navy-50 text-navy-400'
          }`}
        >
          {edited ? 'Edited' : 'Unedited'}
        </span>
      </div>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Type your corrected translation here, or click ‘use as base for editing’ above to start from the MT output…"
        className="flex-1 resize-none p-4 text-sm leading-relaxed text-navy-800 placeholder:text-navy-300 focus:outline-none min-h-[140px]"
      />
    </section>
  );
}
