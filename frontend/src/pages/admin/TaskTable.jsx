import React, { useState } from 'react';
import api from '../../api/client';

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return '';
  }
}

export default function TaskTable({ tasks, onChanged }) {
  const [busyId, setBusyId] = useState(null);

  async function handleCancel(task) {
    if (!window.confirm(`Cancel the pending task "${task.title}" for ${task.expert?.name}?`)) return;
    setBusyId(task._id);
    try {
      await api.delete(`/admin/tasks/${task._id}`);
      onChanged();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="bg-white border border-navy-100 rounded-lg shadow-card overflow-hidden">
      <div className="px-5 py-3 border-b border-navy-100">
        <h2 className="text-sm font-semibold text-navy-700">Assigned tasks ({tasks.length})</h2>
      </div>

      {tasks.length === 0 ? (
        <p className="px-5 py-6 text-sm text-navy-400 italic">No tasks have been assigned yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-navy-400 uppercase border-b border-navy-100">
                <th className="px-5 py-2 font-medium">Task</th>
                <th className="px-4 py-2 font-medium">Expert</th>
                <th className="px-4 py-2 font-medium">Pair</th>
                <th className="px-4 py-2 font-medium">Assigned</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t._id} className="border-b border-navy-50 last:border-0">
                  <td className="px-5 py-2.5 text-navy-700 font-medium">{t.title}</td>
                  <td className="px-4 py-2.5 text-navy-600">
                    {t.expert?.name} <span className="text-navy-400 text-xs">({t.expert?.folderName})</span>
                  </td>
                  <td className="px-4 py-2.5 text-navy-700 whitespace-nowrap">
                    {t.sourceLanguage.code.toUpperCase()} → {t.targetLanguage.code.toUpperCase()}
                  </td>
                  <td className="px-4 py-2.5 text-navy-400 whitespace-nowrap">{formatDate(t.createdAt)}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        t.status === 'completed'
                          ? 'bg-indiagreen-500/10 text-indiagreen-600'
                          : 'bg-navy-50 text-navy-500'
                      }`}
                    >
                      {t.status}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    {t.status === 'pending' && (
                      <button
                        disabled={busyId === t._id}
                        onClick={() => handleCancel(t)}
                        className="text-xs font-medium text-diffrem-text hover:underline disabled:opacity-40"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
