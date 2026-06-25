import React, { useCallback, useEffect, useState } from 'react';
import Header from '../../components/Header';
import AssignTaskForm from './AssignTaskForm';
import TaskTable from './TaskTable';
import api from '../../api/client';

export default function AssignTasksPage() {
  const [languages, setLanguages] = useState([]);
  const [experts, setExperts] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([api.get('/languages'), api.get('/admin/experts'), api.get('/admin/tasks')])
      .then(([langRes, expertsRes, tasksRes]) => {
        setLanguages(langRes.data.languages);
        setExperts(expertsRes.data.experts);
        setTasks(tasksRes.data.tasks);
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
          <h1 className="text-lg font-semibold text-navy-800">Assign Tasks</h1>
          <p className="text-sm text-navy-400">
            Upload a source document and hand it to one or more registered experts.
          </p>
        </div>

        {loading ? (
          <p className="text-navy-400 text-sm">Loading…</p>
        ) : (
          <>
            <AssignTaskForm languages={languages} experts={experts} onAssigned={load} />
            <TaskTable tasks={tasks} onChanged={load} />
          </>
        )}
      </main>
    </div>
  );
}
