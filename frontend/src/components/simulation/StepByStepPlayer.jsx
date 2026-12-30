import { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  Cpu,
  Clock,
  CheckCircle2,
  Layers,
} from 'lucide-react';
import { getProcessColor } from '../../utils/processColors';

export function StepByStepPlayer({ steps, onStepChange }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(1400);

  useEffect(() => {
    setCurrentIdx(0);
    setIsPlaying(false);
  }, [steps]);

  const step = steps && steps.length > 0 ? steps[currentIdx] : null;

  useEffect(() => {
    if (onStepChange && step) {
      onStepChange(step);
    }
  }, [step, onStepChange]);

  useEffect(() => {
    if (!isPlaying || !steps || steps.length === 0) return undefined;
    if (currentIdx >= steps.length - 1) {
      setIsPlaying(false);
      return undefined;
    }

    const timer = setTimeout(() => {
      setCurrentIdx((prev) => Math.min(steps.length - 1, prev + 1));
    }, speedMs);

    return () => clearTimeout(timer);
  }, [isPlaying, currentIdx, steps, speedMs]);

  if (!steps || steps.length === 0) {
    return null;
  }

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentIdx(0);
  };

  const handlePlayToggle = () => {
    if (currentIdx >= steps.length - 1) {
      setCurrentIdx(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  const eventBadgeClass = {
    DISPATCH: 'badge-blue',
    PREEMPT: 'badge-amber',
    TIME_SLICE: 'badge-violet',
    IDLE: 'badge-slate',
    COMPLETE: 'badge-emerald',
  };

  const remainingEntries = Object.entries(step.remainingTimes || {});

  return (
    <div className="card p-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Step-by-Step Execution Replay
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Every scheduling event and explanation comes directly from the C++ engine trace.
          </p>
        </div>

        {/* Playback controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="btn-secondary py-2 px-3 text-xs"
            title="Reset to first step"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setCurrentIdx((prev) => Math.max(0, prev - 1));
            }}
            disabled={currentIdx === 0}
            className="btn-secondary py-2 px-3 text-xs"
            title="Previous step"
          >
            <SkipBack className="w-3.5 h-3.5" />
            Prev
          </button>
          <button
            type="button"
            onClick={handlePlayToggle}
            className="btn-primary py-2 px-4 text-xs"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                {currentIdx >= steps.length - 1 ? 'Replay' : currentIdx > 0 ? 'Resume' : 'Play'}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setCurrentIdx((prev) => Math.min(steps.length - 1, prev + 1));
            }}
            disabled={currentIdx >= steps.length - 1}
            className="btn-secondary py-2 px-3 text-xs"
            title="Next step"
          >
            Next
            <SkipForward className="w-3.5 h-3.5" />
          </button>

          <label className="inline-flex items-center gap-1.5 ml-1 text-xs text-slate-500 dark:text-slate-400">
            <span>Speed</span>
            <select
              value={speedMs}
              onChange={(e) => setSpeedMs(Number(e.target.value))}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f172a] px-2 py-1.5 text-xs text-slate-800 dark:text-slate-200"
            >
              <option value={2200}>0.5x</option>
              <option value={1400}>1x</option>
              <option value={800}>1.5x</option>
              <option value={450}>2.5x</option>
            </select>
          </label>
        </div>
      </div>

      {/* Progress scrubber */}
      <div className="mt-4 flex items-center gap-3">
        <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums w-20 shrink-0">
          Step {currentIdx + 1} / {steps.length}
        </span>
        <input
          type="range"
          min={0}
          max={steps.length - 1}
          value={currentIdx}
          onChange={(e) => {
            setIsPlaying(false);
            setCurrentIdx(Number(e.target.value));
          }}
          className="flex-1 accent-blue-600 cursor-pointer"
          aria-label="Simulation step scrubber"
        />
        <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums w-20 text-right shrink-0">
          t={step.time}
          {step.endTime > step.time ? `–${step.endTime}` : ''}
        </span>
      </div>

      {/* State cards */}
      <div className="mt-5 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card-muted p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            <Clock className="w-3.5 h-3.5" />
            Simulated Time
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
              t = {step.time}
            </span>
            <span className={eventBadgeClass[step.eventType] || 'badge-slate'}>
              {step.eventType.replace('_', ' ')}
            </span>
          </div>
        </div>

        <div className="card-muted p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            <Cpu className="w-3.5 h-3.5" />
            CPU State
          </div>
          <div className="mt-2 flex items-center gap-2.5">
            {step.cpuState === 'RUNNING' && step.runningProcessId ? (
              <>
                <span
                  className="inline-flex items-center justify-center px-3 py-1 rounded-lg text-sm font-bold text-white shadow-sm"
                  style={{ backgroundColor: getProcessColor(step.runningProcessId).bg }}
                >
                  {step.runningProcessId}
                </span>
                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  Running
                </span>
              </>
            ) : (
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                Idle
              </span>
            )}
          </div>
        </div>

        <div className="card-muted p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            <Layers className="w-3.5 h-3.5" />
            Ready Queue
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5 min-h-[28px] items-center">
            {step.readyQueue && step.readyQueue.length > 0 ? (
              step.readyQueue.map((pid, idx) => (
                <span
                  key={`${pid}-${idx}`}
                  className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold text-white"
                  style={{ backgroundColor: getProcessColor(pid).bg }}
                >
                  {pid}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-400 italic">Empty</span>
            )}
          </div>
        </div>

        <div className="card-muted p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Completed
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5 min-h-[28px] items-center">
            {step.completedProcesses && step.completedProcesses.length > 0 ? (
              step.completedProcesses.map((pid) => (
                <span key={pid} className="badge-emerald font-mono">
                  {pid}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-400 italic">None yet</span>
            )}
          </div>
        </div>
      </div>

      {/* Decision explanation */}
      <div className="mt-4 rounded-xl bg-blue-50/70 dark:bg-blue-500/10 border border-blue-200/70 dark:border-blue-500/20 px-4 py-3.5">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-300 mb-1">
          Scheduler Decision
        </p>
        <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
          {step.explanation}
        </p>
      </div>

      {/* Remaining burst times grid */}
      <div className="mt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">
          Remaining Burst Time (at decision start)
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {remainingEntries.map(([pid, rem]) => {
            const color = getProcessColor(pid);
            const isActive = step.runningProcessId === pid;
            return (
              <div
                key={pid}
                className={`rounded-lg border px-3 py-2 text-xs transition-colors ${
                  isActive
                    ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-500/10'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold flex items-center gap-1.5 text-slate-800 dark:text-slate-100">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color.bg }} />
                    {pid}
                  </span>
                  <span className={`font-mono font-bold tabular-nums ${rem === 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-200'}`}>
                    {rem === 0 ? 'Done' : `${rem}u`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
