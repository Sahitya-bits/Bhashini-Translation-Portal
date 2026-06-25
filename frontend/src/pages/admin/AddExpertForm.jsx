import React, { useState } from 'react';
import api from '../../api/client';

export default function AddExpertForm({ onCreated }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [designation, setDesignation] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/admin/experts', { name, email, designation });
      setCreated(data);
      setName('');
      setEmail('');
      setDesignation('');
      onCreated?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create expert.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white border border-navy-100 rounded-lg shadow-card p-5">
      <h2 className="text-sm font-semibold text-navy-700 mb-4">Add a language expert</h2>

      <form onSubmit={handleSubmit} className="grid sm:grid-cols-3 gap-3 items-end">
        <div>
          <label className="block text-xs font-semibold tracking-wide text-navy-400 uppercase mb-1">
            Full name
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-navy-200 rounded-md px-3 py-2 text-sm focus:border-navy-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold tracking-wide text-navy-400 uppercase mb-1">
            Official email
          </label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@digitalindia.gov.in"
            className="w-full border border-navy-200 rounded-md px-3 py-2 text-sm focus:border-navy-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold tracking-wide text-navy-400 uppercase mb-1">
            Designation (optional)
          </label>
          <input
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            className="w-full border border-navy-200 rounded-md px-3 py-2 text-sm focus:border-navy-500"
          />
        </div>
        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={submitting}
            className="text-sm font-medium px-5 py-2 rounded-md bg-navy-700 text-white hover:bg-navy-800 disabled:opacity-50"
          >
            {submitting ? 'Adding…' : 'Add expert'}
          </button>
        </div>
      </form>

      {error && <p className="mt-3 text-sm text-diffrem-text bg-diffrem-bg rounded-md px-3 py-2">{error}</p>}

      {created && (
        <div className="mt-3 text-sm bg-diffadd-bg text-diffadd-text rounded-md px-3 py-2">
          <p>
            Expert <strong>{created.user.folderName}</strong> ({created.user.email}) created. Share this
            one-time temporary password with them directly — it will not be shown again:
          </p>
          <code className="block mt-1 bg-white/70 rounded px-2 py-1 text-navy-800 font-mono text-sm">
            {created.temporaryPassword}
          </code>
        </div>
      )}
    </div>
  );
}
