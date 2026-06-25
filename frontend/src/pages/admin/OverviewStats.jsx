import React from 'react';

function StatCard({ label, value }) {
  return (
    <div className="bg-white border border-navy-100 rounded-lg shadow-card px-5 py-4">
      <p className="text-xs font-semibold tracking-wide text-navy-400 uppercase">{label}</p>
      <p className="text-2xl font-semibold text-navy-800 mt-1">{value}</p>
    </div>
  );
}

export default function OverviewStats({ overview }) {
  if (!overview) return null;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Experts" value={overview.expertCount} />
        <StatCard label="Active experts" value={overview.activeExpertCount} />
        <StatCard label="Language pairs in use" value={overview.pairCount} />
        <StatCard label="Total submissions" value={overview.submissionCount} />
      </div>

      {overview.byLanguagePair.length > 0 && (
        <div className="bg-white border border-navy-100 rounded-lg shadow-card overflow-hidden">
          <div className="px-5 py-3 border-b border-navy-100">
            <h2 className="text-sm font-semibold text-navy-700">Submissions by language pair</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-navy-400 uppercase border-b border-navy-100">
                  <th className="px-5 py-2 font-medium">Pair</th>
                  <th className="px-4 py-2 font-medium">Experts working on it</th>
                  <th className="px-4 py-2 font-medium">Submissions</th>
                </tr>
              </thead>
              <tbody>
                {overview.byLanguagePair.map((p) => (
                  <tr key={`${p.source}-${p.target}`} className="border-b border-navy-50 last:border-0">
                    <td className="px-5 py-2.5 text-navy-700">
                      {p.sourceName} → {p.targetName}
                    </td>
                    <td className="px-4 py-2.5 text-navy-700">{p.expertCount}</td>
                    <td className="px-4 py-2.5 text-navy-700">{p.submissions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
