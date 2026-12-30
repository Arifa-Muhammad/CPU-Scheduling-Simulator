import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  Play,
  Download,
  Upload,
  Database,
  AlertCircle,
  Loader2,
  ListPlus,
} from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { SAMPLE_DATASETS } from '../utils/sampleDatasets';
import { exportProcessesJson } from '../utils/exportUtils';
import { getProcessColor } from '../utils/processColors';
import { ProcessModalForm } from '../components/forms/ProcessModalForm';
import { EmptyState } from '../components/common/EmptyState';

export function ProcessInputPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const {
    processes,
    addProcess,
    updateProcess,
    deleteProcess,
    clearProcesses,
    replaceProcesses,
    selectedAlgorithm,
    setSelectedAlgorithm,
    timeQuantum,
    setTimeQuantum,
    lowerNumberIsHigherPriority,
    setLowerNumberIsHigherPriority,
    algorithms,
    executeSimulation,
    loading,
    error,
    setError,
  } = useSimulation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProcess, setEditingProcess] = useState(null);
  const [localError, setLocalError] = useState('');

  const activeAlgInfo = algorithms.find((a) => a.id === selectedAlgorithm);
  const isPriorityAlg = selectedAlgorithm === 'PRIORITY_NP' || selectedAlgorithm === 'PRIORITY_P';
  const isRoundRobin = selectedAlgorithm === 'RR';

  const displayAlgos =
    algorithms.length > 0
      ? algorithms
      : [
          { id: 'FCFS', name: 'First Come First Serve', shortName: 'FCFS', preemptive: false },
          { id: 'SJF', name: 'Shortest Job First (Non-Preemptive)', shortName: 'SJF', preemptive: false },
          { id: 'SRTF', name: 'Shortest Remaining Time First (Preemptive)', shortName: 'SRTF', preemptive: true },
          { id: 'PRIORITY_NP', name: 'Priority Scheduling (Non-Preemptive)', shortName: 'Priority (NP)', preemptive: false },
          { id: 'PRIORITY_P', name: 'Priority Scheduling (Preemptive)', shortName: 'Priority (P)', preemptive: true },
          { id: 'RR', name: 'Round Robin', shortName: 'Round Robin', preemptive: true },
        ];

  const handleSaveProcess = (proc) => {
    setLocalError('');
    setError(null);
    if (editingProcess) {
      updateProcess(editingProcess.id, proc);
    } else {
      addProcess(proc);
    }
    setEditingProcess(null);
  };

  const handleLoadSample = (dataset) => {
    setLocalError('');
    setError(null);
    replaceProcesses(dataset.processes.map((p) => ({ ...p })));
    if (dataset.recommendedQuantum) {
      setTimeQuantum(dataset.recommendedQuantum);
    }
  };

  const handleImportJson = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLocalError('');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        throw new Error('JSON file must contain a non-empty array of processes.');
      }
      const seen = new Set();
      const cleaned = parsed.map((item, idx) => {
        const id = String(item.id ?? '').trim();
        if (!id) throw new Error(`Row ${idx + 1}: missing process id.`);
        if (seen.has(id.toLowerCase())) throw new Error(`Duplicate process id "${id}".`);
        seen.add(id.toLowerCase());
        const at = Number(item.arrivalTime);
        const bt = Number(item.burstTime);
        const pri = item.priority === undefined ? 1 : Number(item.priority);
        if (!Number.isInteger(at) || at < 0) throw new Error(`Process ${id}: arrivalTime must be an integer >= 0.`);
        if (!Number.isInteger(bt) || bt <= 0) throw new Error(`Process ${id}: burstTime must be an integer > 0.`);
        if (!Number.isInteger(pri)) throw new Error(`Process ${id}: priority must be an integer.`);
        return { id, arrivalTime: at, burstTime: bt, priority: pri };
      });
      replaceProcesses(cleaned);
    } catch (err) {
      setLocalError(err.message || 'Failed to import JSON file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleRun = async () => {
    setLocalError('');
    setError(null);
    if (processes.length === 0) {
      setLocalError('Please add at least one process or load a sample dataset before running.');
      return;
    }
    if (isRoundRobin) {
      const tq = Number(timeQuantum);
      if (!Number.isInteger(tq) || tq <= 0) {
        setLocalError('Time Quantum must be a whole integer greater than 0.');
        return;
      }
    }
    try {
      await executeSimulation();
      navigate('/results');
    } catch {
      // Error displayed via context `error`.
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Process Input &amp; Configuration
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Configure your process queue and scheduling parameters, then execute on the C++ backend.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={loading}
          className="btn-primary px-6 py-2.5 self-start sm:self-auto"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
          {loading ? 'Running Engine...' : 'Run Simulation'}
        </button>
      </div>

      {(localError || error) && (
        <div className="rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 px-4 py-3 flex items-start gap-2.5 text-sm text-rose-700 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{localError || error}</span>
        </div>
      )}

      {/* Algorithm Configuration Card */}
      <div className="card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Scheduling Algorithm
          </h2>
          {activeAlgInfo && (
            <span className={activeAlgInfo.preemptive ? 'badge-violet' : 'badge-blue'}>
              {activeAlgInfo.preemptive ? 'Preemptive Execution Mode' : 'Non-Preemptive Execution Mode'}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label htmlFor="alg-select" className="label-text">Select Algorithm</label>
            <select
              id="alg-select"
              value={selectedAlgorithm}
              onChange={(e) => setSelectedAlgorithm(e.target.value)}
              className="input-field"
            >
              {displayAlgos.map((a) => {
                const mode = a.preemptive ? 'Preemptive' : 'Non-Preemptive';
                const label = a.name.includes('Preemptive') ? a.name : `${a.name} (${mode})`;
                return (
                  <option key={a.id} value={a.id}>
                    {label}
                  </option>
                );
              })}
            </select>
          </div>

          {isRoundRobin && (
            <div>
              <label htmlFor="time-quantum" className="label-text">Time Quantum</label>
              <input
                id="time-quantum"
                type="number"
                min="1"
                step="1"
                value={timeQuantum}
                onChange={(e) => setTimeQuantum(e.target.value)}
                className="input-field tabular-nums font-mono"
              />
            </div>
          )}

          {isPriorityAlg && (
            <div>
              <label htmlFor="pri-mode" className="label-text">Priority Convention</label>
              <select
                id="pri-mode"
                value={lowerNumberIsHigherPriority ? 'lower' : 'higher'}
                onChange={(e) => setLowerNumberIsHigherPriority(e.target.value === 'lower')}
                className="input-field"
              >
                <option value="lower">Lower number = Higher priority</option>
                <option value="higher">Higher number = Higher priority</option>
              </select>
            </div>
          )}
        </div>

        {activeAlgInfo?.description && (
          <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-[#0f172a] border border-slate-200/70 dark:border-slate-800 rounded-lg px-3.5 py-2.5 leading-relaxed">
            {activeAlgInfo.description}
          </p>
        )}
      </div>

      {/* Process Table Toolbar + Table */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setEditingProcess(null);
                setModalOpen(true);
              }}
              className="btn-primary py-2 text-xs"
            >
              <Plus className="w-4 h-4" />
              Add Process
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-secondary py-2 text-xs"
            >
              <Upload className="w-3.5 h-3.5" />
              Import JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImportJson}
            />
            <button
              type="button"
              onClick={() => exportProcessesJson(processes)}
              disabled={processes.length === 0}
              className="btn-secondary py-2 text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </button>
          </div>

          {processes.length > 0 && (
            <button
              type="button"
              onClick={clearProcesses}
              className="btn-ghost text-xs text-rose-600 dark:text-rose-400"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear All
            </button>
          )}
        </div>

        {processes.length === 0 ? (
          <EmptyState
            icon={ListPlus}
            title="Your process queue is empty"
            description="Add processes manually or pick one of the textbook sample datasets below to get started immediately."
            action={
              <>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProcess(null);
                    setModalOpen(true);
                  }}
                  className="btn-primary"
                >
                  <Plus className="w-4 h-4" />
                  Add First Process
                </button>
                <button
                  type="button"
                  onClick={() => handleLoadSample(SAMPLE_DATASETS[0])}
                  className="btn-secondary"
                >
                  <Database className="w-4 h-4" />
                  Load Balanced Sample
                </button>
              </>
            }
          />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-[#0f172a] border-b border-slate-200/80 dark:border-slate-800 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Process</th>
                    <th className="px-4 py-3 text-right">Arrival Time</th>
                    <th className="px-4 py-3 text-right">Burst Time</th>
                    <th className="px-4 py-3 text-right">Priority</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 tabular-nums">
                  {processes.map((proc) => {
                    const color = getProcessColor(proc.id);
                    return (
                      <tr key={proc.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                          <span className="inline-flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: color.bg }} />
                            <span className="font-mono">{proc.id}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-slate-700 dark:text-slate-200">
                          {proc.arrivalTime}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-slate-700 dark:text-slate-200">
                          {proc.burstTime}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-slate-700 dark:text-slate-200">
                          {proc.priority}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProcess(proc);
                                setModalOpen(true);
                              }}
                              aria-label={`Edit ${proc.id}`}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteProcess(proc.id)}
                              aria-label={`Delete ${proc.id}`}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Sample Datasets */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Sample Process Datasets
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SAMPLE_DATASETS.map((ds) => (
            <button
              key={ds.id}
              type="button"
              onClick={() => handleLoadSample(ds)}
              className="card p-4 text-left hover:border-blue-400 dark:hover:border-blue-500/60 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  {ds.name}
                </span>
                <span className="badge-slate font-mono">{ds.processes.length} proc</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {ds.description}
              </p>
            </button>
          ))}
        </div>
      </div>

      <ProcessModalForm
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingProcess(null);
        }}
        onSave={handleSaveProcess}
        existingProcesses={processes}
        editingProcess={editingProcess}
      />
    </div>
  );
}
