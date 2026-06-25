import React, { useState } from 'react';
import api from '../../api/client';

export default function AssignTaskForm({ languages, experts, onAssigned }) {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [instruction, setInstruction] = useState('');
  const [sourceLanguage, setSourceLanguage] = useState('en');
  const [targetLanguage, setTargetLanguage] = useState('hi');
  const [selectedIds, setSelectedIds] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const activeExperts = experts.filter((e) => e.isActive);
  const allSelected = activeExperts.length > 0 && selectedIds.length === activeExperts.length;

  function toggleExpert(id) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function toggleAll() {
    setSelectedIds(allSelected ? [] : activeExperts.map((e) => e._id));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!file) return setError('Please choose a .txt or .docx file to upload.');
    if (selectedIds.length === 0) return setError('Select at least one expert to assign this task to.');

    const form = new FormData();
    form.append('file', file);
    form.append('title', title);
    form.append('instruction', instruction);
    form.append('sourceLanguage', sourceLanguage);
    form.append('targetLanguage', targetLanguage);
    form.append('expertIds', JSON.stringify(selectedIds));

    setSubmitting(true);
    try {
      const { data } = await api.post('/admin/tasks', form);
      setSuccess(data.message);
      setFile(null);
      setTitle('');
      setInstruction('');
      setSelectedIds([]);
      onAssigned?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not assign the task.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white border border-navy-100 rounded-lg shadow-card p-5">
      <h2 className="text-sm font-semibold text-navy-700 mb-4">Assign a task</h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold tracking-wide text-navy-400 uppercase mb-1">
              Source file (.txt or .docx)
            </label>
            <input
              type="file"
              accept=".txt,.docx"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full border border-navy-200 rounded-md px-3 py-2 text-sm file:mr-3 file:px-2 file:py-1 file:rounded file:border-0 file:bg-navy-50 file:text-navy-600"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold tracking-wide text-navy-400 uppercase mb-1">
              Title (optional — defaults to filename)
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Agriculture policy article"
              className="w-full border border-navy-200 rounded-md px-3 py-2 text-sm focus:border-navy-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold tracking-wide text-navy-400 uppercase mb-1">
            Instruction
          </label>
          <input
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            placeholder='e.g. "Convert English to Gujarati"'
            className="w-full border border-navy-200 rounded-md px-3 py-2 text-sm focus:border-navy-500"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold tracking-wide text-navy-400 uppercase mb-1">
              Source language
            </label>
            <select
              value={sourceLanguage}
              onChange={(e) => setSourceLanguage(e.target.value)}
              className="w-full border border-navy-200 rounded-md px-3 py-2 text-sm bg-white focus:border-navy-500"
            >
              {languages.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name} ({l.code})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold tracking-wide text-navy-400 uppercase mb-1">
              Target language
            </label>
            <select
              value={targetLanguage}
              onChange={(e) => setTargetLanguage(e.target.value)}
              className="w-full border border-navy-200 rounded-md px-3 py-2 text-sm bg-white focus:border-navy-500"
            >
              {languages.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name} ({l.code})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold tracking-wide text-navy-400 uppercase">
              Assign to
            </label>
            <button
              type="button"
              onClick={toggleAll}
              className="text-xs font-medium text-navy-600 hover:underline"
            >
              {allSelected ? 'Clear all' : `Select all registered experts (${activeExperts.length})`}
            </button>
          </div>

          {activeExperts.length === 0 ? (
            <p className="text-sm text-navy-400 italic">
              No active experts yet — add one from the Admin Panel first.
            </p>
          ) : (
            <div className="border border-navy-200 rounded-md max-h-44 overflow-y-auto divide-y divide-navy-50">
              {activeExperts.map((expert) => (
                <label
                  key={expert._id}
                  className="flex items-center gap-2 px-3 py-2 text-sm cursor-pointer hover:bg-navy-50"
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(expert._id)}
                    onChange={() => toggleExpert(expert._id)}
                    className="accent-navy-700"
                  />
                  <span className="text-navy-700">{expert.name}</span>
                  <span className="text-navy-400 text-xs">({expert.folderName})</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {error && <p className="text-sm text-diffrem-text bg-diffrem-bg rounded-md px-3 py-2">{error}</p>}
        {success && <p className="text-sm text-diffadd-text bg-diffadd-bg rounded-md px-3 py-2">{success}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="self-start text-sm font-medium px-5 py-2 rounded-md bg-navy-700 text-white hover:bg-navy-800 disabled:opacity-50"
        >
          {submitting ? 'Assigning…' : 'Assign task'}
        </button>
      </form>
    </div>
  );
}
