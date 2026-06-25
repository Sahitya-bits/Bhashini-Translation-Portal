import React, { useCallback, useEffect, useState } from 'react';
import Header from '../../components/Header';
import AddExpertForm from './AddExpertForm';
import ExpertTable from './ExpertTable';
import OverviewStats from './OverviewStats';
import api from '../../api/client';

export default function AdminDashboard() {
  const [experts, setExperts] = useState([]);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([api.get('/admin/experts'), api.get('/admin/overview')])
      .then(([expertsRes, overviewRes]) => {
        setExperts(expertsRes.data.experts);
        setOverview(overviewRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
        <div>
          <h1 className="text-lg font-semibold text-navy-800">Admin Panel</h1>
          <p className="text-sm text-navy-400">Manage language experts and review portal-wide activity.</p>
        </div>

        {loading ? (
          <p className="text-navy-400 text-sm">Loading…</p>
        ) : (
          <>
            <OverviewStats overview={overview} />
            <AddExpertForm onCreated={load} />
            <ExpertTable experts={experts} onChanged={load} />
          </>
        )}
      </main>
    </div>
  );
}
