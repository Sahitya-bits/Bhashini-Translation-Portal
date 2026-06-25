import React from 'react';

function truncate(str, n = 48) {
  if (!str) return '';
  return str.length > n ? `${str.slice(0, n)}…` : str;
}

function formatTime(iso) {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export default function SubmissionLog({ records, sourceLanguage, targetLanguage }) {
  return (
    <div className="bg-white border border-navy-100 rounded-lg shadow-card overflow-hidden">
      <div className="px-4 sm:px-6 py-3 border-b border-navy-100">
        <h2 className="text-xs font-semibold tracking-wide text-navy-500 uppercase">
          Submission Log — {sourceLanguage?.toUpperCase()} → {targetLanguage?.toUpperCase()}
        </h2>
      </div>

      {records.length === 0 ? (
        <p className="px-4 sm:px-6 py-6 text-sm text-navy-400 italic">
          No submissions yet for this language pair in this session.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-navy-400 uppercase border-b border-navy-100">
                <th className="px-4 sm:px-6 py-2 font-medium">Source (preview)</th>
                <th className="px-4 py-2 font-medium">MT output (preview)</th>
                <th className="px-4 py-2 font-medium">Expert correction (preview)</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2 font-medium">Time</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r._id} className="border-b border-navy-50 last:border-0">
                  <td className="px-4 sm:px-6 py-2.5 text-navy-700">{truncate(r.sourceText)}</td>
                  <td className="px-4 py-2.5 text-navy-700">{truncate(r.mtOutput)}</td>
                  <td className="px-4 py-2.5 text-navy-700">{truncate(r.correctedTranslation)}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        r.status === 'edited'
                          ? 'bg-indiagreen-500/10 text-indiagreen-600'
                          : 'bg-navy-50 text-navy-400'
                      }`}
                    >
                      {r.status === 'edited' ? 'edited' : 'no edit'}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-navy-400">{formatTime(r.submittedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
