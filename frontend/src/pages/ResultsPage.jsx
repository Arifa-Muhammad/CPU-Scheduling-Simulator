import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Clock,
  Timer,
  Zap,
  ArrowRight,
  Download,
  RotateCcw,
  BarChart3,
  Cpu,
  Shuffle,
  PauseCircle,
} from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { exportResultsCsv } from '../utils/exportUtils';
import { getProcessColor } from '../utils/processColors';
import { MetricCard } from '../components/common/MetricCard';
import { EmptyState } from '../components/common/EmptyState';
import { GanttChart } from '../components/simulation/GanttChart';
import { StepByStepPlayer } from '../components/simulation/StepByStepPlayer';
import { ProcessResultTable } from '../components/simulation/ProcessResultTable';

export function ResultsPage() {
  const { currentResult, resetResults, processes } = useSimulation();
  const [activeStep, setActiveStep] = useState(null);

  const handleStepChange = useCallback((step) => {
    setActiveStep(step);
  }, []);

  const activeSegmentIndex = useMemo(() => {
    if (!currentResult || !activeStep || activeStep.eventType === 'COMPLETE') return null;
    const idx = currentResult.segments.findIndex((seg) => {
      if (activeStep.cpuState === 'IDLE') {
        return seg.isIdle && activeStep.time >= seg.startTime && activeStep.time < seg.endTime;
      }
      return (
        !seg.isIdle &&
        seg.processId === activeStep.runningProcessId &&
        activeStep.time >= seg.startTime &&
        activeStep.time < seg.endTime
      );
    });
    return idx >= 0 ? idx : null;
  }, [currentResult, activeStep]);

  if (!currentResult) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Simulation Results
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Visual Gantt chart, step-by-step execution trace, and real performance metrics.
          </p>
        </div>
        <EmptyState
          icon={Activity}
          title="No simulation executed yet"
          description={
            processes.length > 0
              ? 'You already have processes queued. Select an algorithm and click Run Simulation to generate results from the C++ engine.'
              : 'Add your processes on the Process Input page and run a scheduling algorithm to view charts, metrics, and execution steps.'
          }
          action={
            <Link to="/processes" className="btn-primary">
              Go to Process Input
              <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />
      </div>
    );
  }

  const m = currentResult.metrics;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className={currentResult.preemptive ? 'badge-violet' : 'badge-blue'}>
              {currentResult.preemptive ? 'Preemptive' : 'Non-Preemptive'}
            </span>
            {currentResult.timeQuantum > 0 && (
              <span className="badge-emerald font-mono">Q = {currentResult.timeQuantum}</span>
            )}
            {(currentResult.algorithm === 'PRIORITY_NP' || currentResult.algorithm === 'PRIORITY_P') && (
              <span className="badge-slate">
                {currentResult.lowerNumberIsHigherPriority
                  ? 'Lower # = Higher Priority'
                  : 'Higher # = Higher Priority'}
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {currentResult.algorithmName}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {currentResult.summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportResultsCsv(currentResult)}
            className="btn-secondary text-xs py-2 px-3.5"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <Link to="/compare" className="btn-secondary text-xs py-2 px-3.5">
            <BarChart3 className="w-3.5 h-3.5" />
            Compare All
          </Link>
          <button
            type="button"
            onClick={resetResults}
            className="btn-ghost text-xs py-2 px-3 text-slate-500"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Metrics summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Avg Waiting Time"
          value={m.averageWaitingTime}
          unit="units"
          tooltip="Mean of (Turnaround Time - Burst Time) across all processes."
          icon={Clock}
          accent="violet"
        />
        <MetricCard
          label="Avg Turnaround Time"
          value={m.averageTurnaroundTime}
          unit="units"
          tooltip="Mean of (Completion Time - Arrival Time) across all processes."
          icon={Timer}
          accent="blue"
        />
        <MetricCard
          label="Avg Response Time"
          value={m.averageResponseTime}
          unit="units"
          tooltip="Mean of (First Start Time - Arrival Time) across all processes."
          icon={Zap}
          accent="amber"
        />
        <MetricCard
          label="CPU Utilization"
          value={m.cpuUtilization}
          unit="%"
          tooltip="(Total Busy Time / Makespan) × 100."
          hint={`Busy ${m.totalBusyTime}u · Makespan ${m.makespan}u`}
          icon={Activity}
          accent="emerald"
        />
      </div>

      {/* Execution order & secondary stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-5 lg:col-span-2">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-3">
            Process Execution Order
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            {currentResult.executionOrder.map((pid, idx) => (
              <div key={`${pid}-${idx}`} className="inline-flex items-center gap-2">
                <span
                  className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold text-white shadow-sm"
                  style={{ backgroundColor: getProcessColor(pid).bg }}
                >
                  {pid}
                </span>
                {idx < currentResult.executionOrder.length - 1 && (
                  <span className="text-slate-400 text-xs">→</span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5 grid grid-cols-3 gap-3 text-center">
          <div>
            <div className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
              <Cpu className="w-3 h-3" /> Total End
            </div>
            <div className="mt-1 text-lg font-bold font-mono text-slate-900 dark:text-white tabular-nums">
              {m.totalExecutionTime}
            </div>
          </div>
          <div>
            <div className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
              <PauseCircle className="w-3 h-3" /> Idle
            </div>
            <div className="mt-1 text-lg font-bold font-mono text-slate-900 dark:text-white tabular-nums">
              {m.idleTime}
            </div>
          </div>
          <div>
            <div className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
              <Shuffle className="w-3 h-3" /> Switches
            </div>
            <div className="mt-1 text-lg font-bold font-mono text-slate-900 dark:text-white tabular-nums">
              {m.contextSwitches}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Gantt Chart synced with Step Player */}
      <GanttChart
        result={currentResult}
        activeSegmentIndex={activeSegmentIndex}
        highlightTime={activeStep ? activeStep.time : null}
      />

      {/* Step-by-Step Simulator */}
      <StepByStepPlayer steps={currentResult.steps} onStepChange={handleStepChange} />

      {/* Completion Table */}
      <ProcessResultTable processResults={currentResult.processResults} />
    </div>
  );
}
