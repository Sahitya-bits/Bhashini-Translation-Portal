import React, { useState } from 'react';
import api from '../api/client';

export default function ChangePasswordModal({ onClose }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/auth/change-password', { currentPassword, newPassword });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not change password.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-navy-900/40 flex items-center justify-center px-4 z-50">
      <div className="bg-white rounded-lg shadow-card w-full max-w-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-navy-800">Change password</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-navy-400 hover:text-navy-600 text-lg leading-none"
          >
            ×
          </button>
        </div>

        {success ? (
          <div>
            <p className="text-sm bg-diffadd-bg text-diffadd-text rounded-md px-3 py-2">
              Password updated successfully.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 w-full bg-navy-700 text-white text-sm font-medium py-2 rounded-md hover:bg-navy-800"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div>
              <label className="block text-xs font-semibold tracking-wide text-navy-400 uppercase mb-1">
                Current password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full border border-navy-200 rounded-md px-3 py-2 text-sm focus:border-navy-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold tracking-wide text-navy-400 uppercase mb-1">
                New password
              </label>
              <input
                type="password"
                required
                autoComplete="new-password"
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full border border-navy-200 rounded-md px-3 py-2 text-sm focus:border-navy-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold tracking-wide text-navy-400 uppercase mb-1">
                Confirm new password
              </label>
              <input
                type="password"
                required
                autoComplete="new-password"
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full border border-navy-200 rounded-md px-3 py-2 text-sm focus:border-navy-500"
              />
            </div>

            {error && <p className="text-sm text-diffrem-text bg-diffrem-bg rounded-md px-3 py-2">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="mt-1 w-full bg-navy-700 text-white text-sm font-medium py-2 rounded-md hover:bg-navy-800 disabled:opacity-50"
            >
              {submitting ? 'Updating…' : 'Update password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
