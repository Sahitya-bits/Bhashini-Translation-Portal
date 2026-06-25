import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import api from '../api/client';

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return '';
  }
}

export default function Tasks() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0, percentComplete: 0 });
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);
  const [error, setError] = useState('');

  function load() {
    setLoading(true);
    api
      .get('/tasks')
      .then(({ data }) => {
        setTasks(data.tasks);
        setStats(data.stats);
      })
      .catch(() => setError('Could not load your tasks.'))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDownload(task, format) {
    setDownloadingId(`${task._id}-${format}`);
    try {
      const token = localStorage.getItem('bhashini_token');
      const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const res = await fetch(`${base}/tasks/${task._id}/download?format=${format}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Download failed.');
      const blob = await res.blob();
      const disposition = res.headers.get('Content-Disposition') || '';
      const match = /filename="(.+)"/.exec(disposition);
      const filename = match ? match[1] : `${task.title}.${format}`;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch {
      setError('Could not download that file. Please try again.');
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-lg font-semibold text-navy-800">My Tasks</h1>
            <p className="text-sm text-navy-400">Translation correction tasks assigned to you.</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/workspace')}
            className="text-sm font-medium px-4 py-2 rounded-md border border-navy-200 text-navy-600 hover:bg-navy-50"
          >
            Open free-form Workspace
          </button>
        </div>

        <div className="bg-white border border-navy-100 rounded-lg shadow-card px-5 py-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="font-medium text-navy-700">
              {stats.completed} of {stats.total} task{stats.total === 1 ? '' : 's'} completed
            </span>
            <span className="text-navy-400">{stats.pending} unfinished</span>
          </div>
          <div className="h-2 rounded-full bg-navy-50 overflow-hidden">
            <div
              className="h-full bg-indiagreen-500 transition-all"
              style={{ width: `${stats.percentComplete}%` }}
            />
          </div>
        </div>

        {error && <div className="rounded-md px-4 py-2 text-sm bg-diffrem-bg text-diffrem-text">{error}</div>}

        <div className="bg-white border border-navy-100 rounded-lg shadow-card overflow-hidden">
          {loading ? (
            <p className="px-5 py-6 text-sm text-navy-400">Loading…</p>
          ) : tasks.length === 0 ? (
            <p className="px-5 py-6 text-sm text-navy-400 italic">
              No tasks have been assigned to you yet. Once an admin assigns one, it will show up here.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-navy-400 uppercase border-b border-navy-100">
                    <th className="px-5 py-2 font-medium">Task</th>
                    <th className="px-4 py-2 font-medium">Pair</th>
                    <th className="px-4 py-2 font-medium">Instruction</th>
                    <th className="px-4 py-2 font-medium">Assigned</th>
                    <th className="px-4 py-2 font-medium">Status</th>
                    <th className="px-4 py-2 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((t) => (
                    <tr key={t._id} className="border-b border-navy-50 last:border-0 align-top">
                      <td className="px-5 py-3 text-navy-700 font-medium">{t.title}</td>
                      <td className="px-4 py-3 text-navy-700 whitespace-nowrap">
                        {t.sourceLanguage.code.toUpperCase()} → {t.targetLanguage.code.toUpperCase()}
                      </td>
                      <td className="px-4 py-3 text-navy-500 max-w-xs">{t.instruction || '—'}</td>
                      <td className="px-4 py-3 text-navy-400 whitespace-nowrap">{formatDate(t.createdAt)}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                            t.status === 'completed'
                              ? 'bg-indiagreen-500/10 text-indiagreen-600'
                              : 'bg-navy-50 text-navy-500'
                          }`}
                        >
                          {t.status === 'completed' ? 'completed' : 'pending'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          disabled={downloadingId === `${t._id}-txt`}
                          onClick={() => handleDownload(t, 'txt')}
                          className="text-xs font-medium text-navy-600 hover:underline mr-3 disabled:opacity-40"
                        >
                          .txt
                        </button>
                        <button
                          disabled={downloadingId === `${t._id}-docx`}
                          onClick={() => handleDownload(t, 'docx')}
                          className="text-xs font-medium text-navy-600 hover:underline mr-3 disabled:opacity-40"
                        >
                          .docx
                        </button>
                        <button
                          onClick={() => navigate(`/workspace?taskId=${t._id}`)}
                          className="text-xs font-medium text-indiagreen-600 hover:underline"
                        >
                          {t.status === 'completed' ? 'Review' : 'Start'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
