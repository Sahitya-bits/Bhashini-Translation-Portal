import React, { useState } from 'react';
import api from '../../api/client';

export default function ExpertTable({ experts, onChanged }) {
  const [busyId, setBusyId] = useState(null);
  const [resetInfo, setResetInfo] = useState(null);

  async function toggleActive(expert) {
    setBusyId(expert._id);
    try {
      await api.patch(`/admin/experts/${expert._id}`, { isActive: !expert.isActive });
      onChanged();
    } finally {
      setBusyId(null);
    }
  }

  async function resetPassword(expert) {
    setBusyId(expert._id);
    try {
      const { data } = await api.post(`/admin/experts/${expert._id}/reset-password`);
      setResetInfo({ email: expert.email, password: data.temporaryPassword });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="bg-white border border-navy-100 rounded-lg shadow-card overflow-hidden">
      <div className="px-5 py-3 border-b border-navy-100">
        <h2 className="text-sm font-semibold text-navy-700">Experts ({experts.length})</h2>
      </div>

      {resetInfo && (
        <div className="m-4 text-sm bg-diffadd-bg text-diffadd-text rounded-md px-3 py-2">
          New temporary password for {resetInfo.email}:{' '}
          <code className="bg-white/70 rounded px-2 py-0.5 font-mono">{resetInfo.password}</code>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-navy-400 uppercase border-b border-navy-100">
              <th className="px-5 py-2 font-medium">Folder</th>
              <th className="px-4 py-2 font-medium">Name</th>
              <th className="px-4 py-2 font-medium">Email</th>
              <th className="px-4 py-2 font-medium">Pairs</th>
              <th className="px-4 py-2 font-medium">Submissions</th>
              <th className="px-4 py-2 font-medium">Status</th>
              <th className="px-4 py-2 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {experts.map((e) => (
              <tr key={e._id} className="border-b border-navy-50 last:border-0">
                <td className="px-5 py-2.5 font-mono text-xs text-navy-500">{e.folderName}</td>
                <td className="px-4 py-2.5 text-navy-700">{e.name}</td>
                <td className="px-4 py-2.5 text-navy-500">{e.email}</td>
                <td className="px-4 py-2.5 text-navy-700">{e.stats?.pairCount ?? 0}</td>
                <td className="px-4 py-2.5 text-navy-700">{e.stats?.submissionCount ?? 0}</td>
                <td className="px-4 py-2.5">
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      e.isActive ? 'bg-indiagreen-500/10 text-indiagreen-600' : 'bg-diffrem-bg text-diffrem-text'
                    }`}
                  >
                    {e.isActive ? 'active' : 'deactivated'}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-right whitespace-nowrap">
                  <button
                    disabled={busyId === e._id}
                    onClick={() => resetPassword(e)}
                    className="text-xs font-medium text-navy-600 hover:underline mr-3 disabled:opacity-40"
                  >
                    Reset password
                  </button>
                  <button
                    disabled={busyId === e._id}
                    onClick={() => toggleActive(e)}
                    className="text-xs font-medium text-navy-600 hover:underline disabled:opacity-40"
                  >
                    {e.isActive ? 'Deactivate' : 'Reactivate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
