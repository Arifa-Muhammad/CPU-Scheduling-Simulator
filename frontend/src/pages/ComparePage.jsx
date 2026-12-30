import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Play,
  Loader2,
  AlertCircle,
  Trophy,
  Info,
  ArrowRight,
} from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { ComparisonCharts } from '../components/charts/ComparisonCharts';
import { EmptyState } from '../components/common/EmptyState';

const ALL_ALGS = [
  { id: 'FCFS', label: 'FCFS', full: 'First Come First Serve' },
  { id: 'SJF', label: 'SJF', full: 'Shortest Job First (NP)' },
  { id: 'SRTF', label: 'SRTF', full: 'Shortest Remaining Time First' },
  { id: 'PRIORITY_NP', label: 'Priority (NP)', full: 'Priority Non-Preemptive' },
  { id: 'PRIORITY_P', label: 'Priority (P)', full: 'Priority Preemptive' },
  { id: 'RR', label: 'Round Robin', full: 'Round Robin' },
];

export function ComparePage() {
  const {
    processes,
    timeQuantum,
    setTimeQuantum,
    lowerNumberIsHigherPriority,
    setLowerNumberIsHigherPriority,
    comparisonResults,
    executeComparison,
    compareLoading,
    error,
    setError,
  } = useSimulation();

  const [selected, setSelected] = useState(ALL_ALGS.map((a) => a.id));
  const [localError, setLocalError] = useState('');

  const toggleAlg = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCompare = async () => {
    setLocalError('');
    setError(null);
    if (processes.length === 0) {
      setLocalError('Add processes first before comparing algorithms.');
      return;
    }
    if (selected.length < 2) {
      setLocalError('Select at least two algorithms to compare.');
      return;
    }
    if (selected.includes('RR') && (!Number.isInteger(Number(timeQuantum)) || Number(timeQuantum) <= 0)) {
      setLocalError('Time Quantum for Round Robin must be an integer greater than 0.');
      return;
    }
    try {
      await executeComparison(selected, Number(timeQuantum), lowerNumberIsHigherPriority);
    } catch {
      // Error surfaced via context.
    }
  };

  const bestWt =
    comparisonResults.length > 0
      ? Math.min(...comparisonResults.map((r) => r.metrics.averageWaitingTime))
      : null;
  const bestTat =
    comparisonResults.length > 0
      ? Math.min(...comparisonResults.map((r) => r.metrics.averageTurnaroundTime))
      : null;
  const bestRt =
    comparisonResults.length > 0
      ? Math.min(...comparisonResults.map((r) => r.metrics.averageResponseTime))
      : null;
  const bestUtil =
    comparisonResults.length > 0
      ? Math.max(...comparisonResults.map((r) => r.metrics.cpuUtilization))
      : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Algorithm Comparison
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Evaluate multiple scheduling algorithms side-by-side on the exact same process workload.
          </p>
        </div>
        <button
          type="button"
          onClick={handleCompare}
          disabled={compareLoading || processes.length === 0}
          className="btn-primary px-5 py-2.5 self-start sm:self-auto"
        >
          {compareLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
          {compareLoading ? 'Comparing...' : 'Run Comparison'}
        </button>
      </div>

      {(localError || error) && (
        <div className="rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 px-4 py-3 flex items-start gap-2.5 text-sm text-rose-700 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{localError || error}</span>
        </div>
      )}

      {/* Selection Controls */}
      <div className="card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Algorithms to Compare ({selected.length} selected)
          </h2>
          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setSelected(ALL_ALGS.map((a) => a.id))}
              className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
            >
              Select All
            </button>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <span className="text-slate-500 dark:text-slate-400">
              Current workload: <strong>{processes.length}</strong> process(es)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {ALL_ALGS.map((alg) => {
            const active = selected.includes(alg.id);
            return (
              <button
                key={alg.id}
                type="button"
                onClick={() => toggleAlg(alg.id)}
                className={`px-3 py-2.5 rounded-lg border text-xs font-semibold transition-all text-center ${
                  active
                    ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0f172a] text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
                title={alg.full}
              >
                {alg.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div>
            <label htmlFor="cmp-quantum" className="label-text">Round Robin Time Quantum</label>
            <input
              id="cmp-quantum"
              type="number"
              min="1"
              step="1"
              value={timeQuantum}
              onChange={(e) => setTimeQuantum(e.target.value)}
              className="input-field font-mono tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="cmp-priority" className="label-text">Priority Convention</label>
            <select
              id="cmp-priority"
              value={lowerNumberIsHigherPriority ? 'lower' : 'higher'}
              onChange={(e) => setLowerNumberIsHigherPriority(e.target.value === 'lower')}
              className="input-field"
            >
              <option value="lower">Lower number = Higher priority</option>
              <option value="higher">Higher number = Higher priority</option>
            </select>
          </div>
        </div>
      </div>

      {processes.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No processes to compare"
          description="Load a sample dataset or add custom processes first so the backend can evaluate every selected algorithm fairly."
          action={
            <Link to="/processes" className="btn-primary">
              Add Processes
              <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />
      ) : comparisonResults.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="Ready to compare algorithms"
          description={`Click "Run Comparison" above to evaluate ${selected.length} scheduling algorithms on your ${processes.length} queued processes using POST /api/compare.`}
        />
      ) : (
        <div className="space-y-6">
          {/* Best-for-workload callout */}
          <div className="rounded-xl bg-blue-50/70 dark:bg-blue-500/10 border border-blue-200/70 dark:border-blue-500/20 px-4 py-3.5 flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              No single CPU scheduling algorithm is universally best. Results depend heavily on
              arrival times, burst time variance, priority rankings, and chosen Round Robin time
              quantum. Green badges and bars highlight the best value for <strong>this specific workload</strong>.
            </p>
          </div>

          {/* Summary Table */}
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-[#0f172a] border-b border-slate-200/80 dark:border-slate-800 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Algorithm</th>
                    <th className="px-4 py-3 text-right">Avg WT</th>
                    <th className="px-4 py-3 text-right">Avg TAT</th>
                    <th className="px-4 py-3 text-right">Avg RT</th>
                    <th className="px-4 py-3 text-right">CPU Util</th>
                    <th className="px-4 py-3 text-right">Throughput</th>
                    <th className="px-5 py-3 text-right">Switches</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 tabular-nums">
                  {comparisonResults.map((r) => {
                    const m = r.metrics;
                    return (
                      <tr key={r.algorithm} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {r.algorithmName}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                            {r.algorithm}
                            {r.timeQuantum > 0 ? ` · Q=${r.timeQuantum}` : ''}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono">
                          <span className={m.averageWaitingTime === bestWt ? 'badge-emerald font-bold gap-1' : ''}>
                            {m.averageWaitingTime === bestWt && <Trophy className="w-3 h-3" />}
                            {m.averageWaitingTime}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono">
                          <span className={m.averageTurnaroundTime === bestTat ? 'badge-emerald font-bold gap-1' : ''}>
                            {m.averageTurnaroundTime === bestTat && <Trophy className="w-3 h-3" />}
                            {m.averageTurnaroundTime}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono">
                          <span className={m.averageResponseTime === bestRt ? 'badge-emerald font-bold gap-1' : ''}>
                            {m.averageResponseTime === bestRt && <Trophy className="w-3 h-3" />}
                            {m.averageResponseTime}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono">
                          <span className={m.cpuUtilization === bestUtil ? 'badge-emerald font-bold' : ''}>
                            {m.cpuUtilization}%
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-slate-600 dark:text-slate-300">
                          {m.throughput}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-slate-600 dark:text-slate-300">
                          {m.contextSwitches}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recharts visualizations */}
          <ComparisonCharts results={comparisonResults} />
        </div>
      )}
    </div>
  );
}
