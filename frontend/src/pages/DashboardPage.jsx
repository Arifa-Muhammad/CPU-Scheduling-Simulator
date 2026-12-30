import { Link, useNavigate } from 'react-router-dom';
import {
  Cpu,
  Clock,
  Timer,
  Zap,
  Activity,
  ListPlus,
  BarChart3,
  ArrowRight,
  Trash2,
  Play,
} from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { MetricCard } from '../components/common/MetricCard';
import { EmptyState } from '../components/common/EmptyState';
import { BackendStatusBadge } from '../components/common/BackendStatusBadge';

export function DashboardPage() {
  const navigate = useNavigate();
  const {
    processes,
    selectedAlgorithm,
    setSelectedAlgorithm,
    algorithms,
    currentResult,
    history,
    loadHistoryItem,
    clearHistory,
    executeSimulation,
    loading,
  } = useSimulation();

  const metrics = currentResult?.metrics || null;

  const handleQuickRun = async () => {
    if (processes.length === 0) {
      navigate('/processes');
      return;
    }
    try {
      await executeSimulation();
      navigate('/results');
    } catch {
      // Error surfaced via context on destination/alert.
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Overview of your current workload and most recent C++ simulation results.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <BackendStatusBadge />
          <button
            type="button"
            onClick={handleQuickRun}
            disabled={loading}
            className="btn-primary"
          >
            <Play className="w-4 h-4" />
            {processes.length > 0 ? 'Quick Run' : 'Add Processes'}
          </button>
        </div>
      </div>

      {/* Live / Real Metrics Grid — shows honest dashes when no simulation has run */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <MetricCard
          label="Total Processes"
          value={processes.length}
          hint={processes.length === 0 ? 'No processes added yet' : 'Ready in workload table'}
          icon={ListPlus}
          accent="slate"
        />
        <MetricCard
          label="Selected Algorithm"
          value={selectedAlgorithm.replace('_', ' ')}
          hint={currentResult ? `Last run: ${currentResult.algorithmName}` : 'No simulation executed yet'}
          icon={Cpu}
          accent="blue"
        />
        <MetricCard
          label="CPU Utilization"
          value={metrics ? metrics.cpuUtilization : null}
          unit="%"
          hint={metrics ? `Busy ${metrics.totalBusyTime} / Makespan ${metrics.makespan}` : 'Run a simulation to measure'}
          tooltip="(Total CPU Busy Time / Makespan) × 100"
          icon={Activity}
          accent="emerald"
        />
        <MetricCard
          label="Avg Waiting Time"
          value={metrics ? metrics.averageWaitingTime : null}
          unit="units"
          hint={metrics ? 'From latest backend simulation' : 'Run a simulation to measure'}
          tooltip="Average time processes spent waiting in the ready queue."
          icon={Clock}
          accent="violet"
        />
        <MetricCard
          label="Avg Turnaround Time"
          value={metrics ? metrics.averageTurnaroundTime : null}
          unit="units"
          hint={metrics ? 'Completion Time - Arrival Time' : 'Run a simulation to measure'}
          tooltip="Average total time from arrival to completion."
          icon={Timer}
          accent="blue"
        />
        <MetricCard
          label="Avg Response Time"
          value={metrics ? metrics.averageResponseTime : null}
          unit="units"
          hint={metrics ? 'First Start Time - Arrival Time' : 'Run a simulation to measure'}
          tooltip="Average time until a process first receives the CPU."
          icon={Zap}
          accent="amber"
        />
      </div>

      {/* Controls & Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Algorithm Quick Select
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Pick a scheduling policy for your next simulation run.
              </p>
            </div>
            <Link
              to="/processes"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
            >
              Configure Workload <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {(algorithms.length > 0
              ? algorithms
              : [
                  { id: 'FCFS', shortName: 'FCFS', preemptive: false },
                  { id: 'SJF', shortName: 'SJF', preemptive: false },
                  { id: 'SRTF', shortName: 'SRTF', preemptive: true },
                  { id: 'PRIORITY_NP', shortName: 'Priority (NP)', preemptive: false },
                  { id: 'PRIORITY_P', shortName: 'Priority (P)', preemptive: true },
                  { id: 'RR', shortName: 'Round Robin', preemptive: true },
                ]
            ).map((alg) => {
              const active = selectedAlgorithm === alg.id;
              return (
                <button
                  key={alg.id}
                  type="button"
                  onClick={() => setSelectedAlgorithm(alg.id)}
                  className={`text-left p-3.5 rounded-xl border transition-all ${
                    active
                      ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-500/15 ring-1 ring-blue-500/30'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-[#0f172a]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {alg.shortName || alg.id}
                    </span>
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${alg.preemptive ? 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300' : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
                      {alg.preemptive ? 'P' : 'NP'}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {alg.id}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="card p-6 flex flex-col justify-between space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Quick Actions
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Jump directly to key simulator workflows.
            </p>
            <div className="mt-4 space-y-2.5">
              <Link to="/processes" className="btn-secondary w-full justify-between">
                <span className="inline-flex items-center gap-2">
                  <ListPlus className="w-4 h-4 text-blue-500" />
                  Manage Processes
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/results" className="btn-secondary w-full justify-between">
                <span className="inline-flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-500" />
                  View Latest Results
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/compare" className="btn-secondary w-full justify-between">
                <span className="inline-flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-violet-500" />
                  Compare Algorithms
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800 p-3.5 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Last Simulation Status:</span>{' '}
            <span className={currentResult ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-slate-500 dark:text-slate-400'}>
              {currentResult ? `Completed (${currentResult.algorithm})` : 'Not executed yet'}
            </span>
          </div>
        </div>
      </div>

      {/* Recent Simulation History */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Simulations
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Stored locally in your browser from real backend executions.
            </p>
          </div>
          {history.length > 0 && (
            <button type="button" onClick={clearHistory} className="btn-ghost text-xs text-rose-600 dark:text-rose-400">
              <Trash2 className="w-3.5 h-3.5" />
              Clear History
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="No simulations recorded yet"
            description="Add a set of processes and run any scheduling algorithm to see real metrics, Gantt charts, and execution history here."
            action={
              <Link to="/processes" className="btn-primary">
                Go to Process Input
                <ArrowRight className="w-4 h-4" />
              </Link>
            }
          />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-[#0f172a] border-b border-slate-200/80 dark:border-slate-800 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Algorithm</th>
                    <th className="px-4 py-3 text-right">Processes</th>
                    <th className="px-4 py-3 text-right">Avg WT</th>
                    <th className="px-4 py-3 text-right">Avg TAT</th>
                    <th className="px-4 py-3 text-right">Avg RT</th>
                    <th className="px-4 py-3 text-right">CPU Util</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 tabular-nums">
                  {history.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {entry.algorithm}
                          {entry.timeQuantum > 0 && (
                            <span className="ml-1.5 text-xs font-mono text-violet-600 dark:text-violet-400">
                              Q={entry.timeQuantum}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {new Date(entry.timestamp).toLocaleString()}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono">{entry.processCount}</td>
                      <td className="px-4 py-3.5 text-right font-mono">{entry.metrics.averageWaitingTime}</td>
                      <td className="px-4 py-3.5 text-right font-mono">{entry.metrics.averageTurnaroundTime}</td>
                      <td className="px-4 py-3.5 text-right font-mono">{entry.metrics.averageResponseTime}</td>
                      <td className="px-4 py-3.5 text-right font-mono">{entry.metrics.cpuUtilization}%</td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            loadHistoryItem(entry);
                            navigate('/results');
                          }}
                          className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          Open
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
