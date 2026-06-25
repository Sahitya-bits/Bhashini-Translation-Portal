import React, { useRef } from 'react';

const MAX_CHARS = 5000;

export default function SourcePanel({ value, onChange, readOnly }) {
  const fileInputRef = useRef(null);

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.txt')) {
      alert('Please upload a .txt file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result).slice(0, MAX_CHARS));
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <section className="bg-white border border-navy-100 rounded-lg shadow-card flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-navy-100">
        <h2 className="text-xs font-semibold tracking-wide text-navy-500 uppercase">Source Text</h2>
        {!readOnly && (
          <div>
            <input ref={fileInputRef} type="file" accept=".txt" className="hidden" onChange={handleFile} />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-xs font-medium px-2.5 py-1 rounded-md border border-navy-200 text-navy-600 hover:bg-navy-50"
            >
              Upload .txt
            </button>
          </div>
        )}
      </div>

      <textarea
        value={value}
        readOnly={readOnly}
        maxLength={readOnly ? undefined : MAX_CHARS}
        onChange={readOnly ? undefined : (e) => onChange(e.target.value)}
        placeholder="Paste or type the source text here, or upload a .txt file…"
        className={`flex-1 resize-none p-4 text-sm leading-relaxed placeholder:text-navy-300 focus:outline-none min-h-[220px] ${
          readOnly ? 'bg-navy-50 text-navy-700 cursor-default' : 'text-navy-800'
        }`}
      />

      <div className="flex items-center justify-end px-4 py-2 border-t border-navy-100">
        <span className="text-xs text-navy-400">
          {readOnly ? `${value.length} chars (fixed by task)` : `${value.length} / ${MAX_CHARS} chars`}
        </span>
      </div>
    </section>
  );
}
