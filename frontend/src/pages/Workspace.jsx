import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import Header from '../components/Header';
import LanguagePairSelector from '../components/LanguagePairSelector';
import SourcePanel from '../components/SourcePanel';
import MTOutputPanel from '../components/MTOutputPanel';
import CorrectionPanel from '../components/CorrectionPanel';
import ActionBar from '../components/ActionBar';
import RemarksBar from '../components/RemarksBar';
import SubmissionLog from '../components/SubmissionLog';
import ExportBar from '../components/ExportBar';
import api from '../api/client';

export default function Workspace() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const taskId = searchParams.get('taskId');

  const [languages, setLanguages] = useState([]);
  const [sourceLanguage, setSourceLanguage] = useState('en');
  const [targetLanguage, setTargetLanguage] = useState('hi');

  const [sourceText, setSourceText] = useState('');
  const [mtOutput, setMtOutput] = useState('');
  const [correction, setCorrection] = useState('');
  const [remarks, setRemarks] = useState('');

  const [activeTask, setActiveTask] = useState(null);
  const [taskLoading, setTaskLoading] = useState(Boolean(taskId));

  const [translating, setTranslating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [records, setRecords] = useState([]);
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    api.get('/languages').then(({ data }) => setLanguages(data.languages));
  }, []);

  // If we were opened with ?taskId=, load that task and lock the workspace
  // to its language pair and source text.
  useEffect(() => {
    if (!taskId) {
      setActiveTask(null);
      return;
    }
    setTaskLoading(true);
    api
      .get(`/tasks/${taskId}`)
      .then(({ data }) => {
        const task = data.task;
        setActiveTask(task);
        setSourceLanguage(task.sourceLanguage.code);
        setTargetLanguage(task.targetLanguage.code);
        setSourceText(task.sourceText);
        setMtOutput('');
        setCorrection('');
        setRemarks('');
      })
      .catch(() => setBanner({ type: 'error', message: 'Could not load that task.' }))
      .finally(() => setTaskLoading(false));
  }, [taskId]);

  const loadLog = useCallback(() => {
    api
      .get('/submissions', { params: { sourceLanguage, targetLanguage, limit: 25 } })
      .then(({ data }) => setRecords(data.records))
      .catch(() => {});
  }, [sourceLanguage, targetLanguage]);

  useEffect(() => {
    loadLog();
  }, [loadLog]);

  const edited = useMemo(() => correction.trim().length > 0 && correction !== mtOutput, [correction, mtOutput]);

  function resetPanels() {
    setSourceText('');
    setMtOutput('');
    setCorrection('');
    setRemarks('');
  }

  // In task mode the source text is fixed by the task, so "Clear" should
  // only reset what the expert has produced so far, not the task itself.
  function clearWorkingArea() {
    if (activeTask) {
      setMtOutput('');
      setCorrection('');
      setRemarks('');
    } else {
      resetPanels();
    }
  }

  function handleSwap() {
    if (activeTask) return; // pair is fixed while working a task
    setSourceLanguage(targetLanguage);
    setTargetLanguage(sourceLanguage);
    resetPanels();
  }

  async function handleTranslate() {
    if (!sourceText.trim()) return;
    setTranslating(true);
    setBanner(null);
    try {
      const { data } = await api.post('/translate', { text: sourceText, sourceLanguage, targetLanguage });
      setMtOutput(data.translatedText);
    } catch (err) {
      setBanner({ type: 'error', message: err.response?.data?.message || 'Translation failed.' });
    } finally {
      setTranslating(false);
    }
  }

  async function handleSubmit() {
    if (!correction.trim()) return;
    setSubmitting(true);
    setBanner(null);
    try {
      await api.post('/submissions', {
        sourceLanguage,
        targetLanguage,
        sourceText,
        mtOutput,
        correctedTranslation: correction,
        remarks,
        taskId: activeTask?._id,
      });
      setBanner({
        type: 'success',
        message: activeTask ? 'Task submitted and marked complete.' : 'Submission saved.',
      });
      if (activeTask) {
        setActiveTask((t) => ({ ...t, status: 'completed' }));
      } else {
        resetPanels();
      }
      loadLog();
    } catch (err) {
      setBanner({ type: 'error', message: err.response?.data?.message || 'Submission failed.' });
    } finally {
      setSubmitting(false);
    }
  }

  function handleExport(format) {
    const token = localStorage.getItem('bhashini_token');
    const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const path = format === 'zip' ? 'zip' : 'csv';
    const url = `${base}/export/${path}?sourceLanguage=${sourceLanguage}&targetLanguage=${targetLanguage}`;
    // Export endpoints require auth, so fetch with the bearer token and
    // trigger a client-side download rather than a plain navigation.
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.message || 'Export failed.');
        }
        const blob = await res.blob();
        const disposition = res.headers.get('Content-Disposition') || '';
        const match = /filename="(.+)"/.exec(disposition);
        const filename = match ? match[1] : `export.${format === 'zip' ? 'zip' : 'csv'}`;
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        link.click();
        URL.revokeObjectURL(link.href);
      })
      .catch((err) => setBanner({ type: 'error', message: err.message }));
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-4">
        {activeTask && (
          <div className="bg-white border border-navy-100 rounded-lg shadow-card px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-navy-800">Task: {activeTask.title}</p>
              {activeTask.instruction && (
                <p className="text-xs text-navy-500 mt-0.5">{activeTask.instruction}</p>
              )}
            </div>
            <Link to="/" className="text-sm font-medium text-navy-600 hover:underline whitespace-nowrap">
              ← Back to My Tasks
            </Link>
          </div>
        )}

        <LanguagePairSelector
          languages={languages}
          sourceLanguage={sourceLanguage}
          targetLanguage={targetLanguage}
          onChangeSource={(v) => {
            setSourceLanguage(v);
            resetPanels();
          }}
          onChangeTarget={(v) => {
            setTargetLanguage(v);
            resetPanels();
          }}
          onSwap={handleSwap}
          disabled={Boolean(activeTask)}
        />

        {banner && (
          <div
            className={`rounded-md px-4 py-2 text-sm ${
              banner.type === 'error' ? 'bg-diffrem-bg text-diffrem-text' : 'bg-diffadd-bg text-diffadd-text'
            }`}
          >
            {banner.message}
          </div>
        )}

        {taskLoading ? (
          <p className="text-navy-400 text-sm">Loading task…</p>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
              <SourcePanel value={sourceText} onChange={setSourceText} readOnly={Boolean(activeTask)} />
              <div className="flex flex-col gap-4">
                <MTOutputPanel
                  mtOutput={mtOutput}
                  correction={correction}
                  loading={translating}
                  onUseAsBase={() => setCorrection(mtOutput)}
                />
                <CorrectionPanel value={correction} onChange={setCorrection} edited={edited} />
              </div>
            </div>

            <ActionBar
              onTranslate={handleTranslate}
              onClear={clearWorkingArea}
              canTranslate={Boolean(sourceText.trim())}
              translating={translating}
            />

            <RemarksBar
              value={remarks}
              onChange={setRemarks}
              onSubmit={handleSubmit}
              canSubmit={Boolean(correction.trim()) && !(activeTask?.status === 'completed')}
              submitting={submitting}
            />
          </>
        )}

        <SubmissionLog records={records} sourceLanguage={sourceLanguage} targetLanguage={targetLanguage} />

        <ExportBar
          sourceLanguage={sourceLanguage}
          targetLanguage={targetLanguage}
          onExportJSON={() => handleExport('zip')}
          onExportCSV={() => handleExport('csv')}
        />
      </main>
    </div>
  );
}
