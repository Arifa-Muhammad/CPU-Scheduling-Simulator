import { useState } from 'react';
import { Download } from 'lucide-react';
import { getProcessColor } from '../../utils/processColors';
import { exportGanttPng } from '../../utils/exportUtils';

export function GanttChart({ result, activeSegmentIndex = null, highlightTime = null }) {
  const [hovered, setHovered] = useState(null);

  if (!result || !result.segments || result.segments.length === 0) {
    return null;
  }

  const segments = result.segments;
  const startMin = segments[0].startTime;
  const endMax = segments[segments.length - 1].endTime;
  const totalSpan = Math.max(1, endMax - startMin);

  // Give each time unit a generous minimum width so short preempted slices stay readable.
  const unitPx = totalSpan <= 15 ? 52 : totalSpan <= 30 ? 36 : totalSpan <= 60 ? 24 : 18;
  const minTrackWidth = Math.max(680, totalSpan * unitPx);

  // Collect unique process IDs for the legend (excluding IDLE).
  const legendIds = Array.from(
    new Set(segments.filter((s) => !s.isIdle).map((s) => s.processId))
  );

  const hasIdle = segments.some((s) => s.isIdle);

  return (
    <div className="card p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Interactive Gantt Chart
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Generated directly from C++ backend segments ({segments.length} block
            {segments.length === 1 ? '' : 's'}, window t={startMin} → t={endMax})
          </p>
        </div>
        <button
          type="button"
          onClick={() => exportGanttPng(result)}
          className="btn-secondary text-xs py-2 px-3 self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5" />
          Export PNG
        </button>
      </div>

      {/* Hover details bar */}
      <div className="mb-4 min-h-[38px] flex items-center px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800 text-xs">
        {hovered ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-700 dark:text-slate-200">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <span
                className="w-2.5 h-2.5 rounded-sm"
                style={{
                  backgroundColor: hovered.isIdle
                    ? '#94a3b8'
                    : getProcessColor(hovered.processId).bg,
                }}
              />
              {hovered.isIdle ? 'CPU Idle' : hovered.processId}
            </span>
            <span className="tabular-nums">
              Start: <strong className="font-mono">{hovered.startTime}</strong>
            </span>
            <span className="tabular-nums">
              End: <strong className="font-mono">{hovered.endTime}</strong>
            </span>
            <span className="tabular-nums">
              Duration: <strong className="font-mono">{hovered.endTime - hovered.startTime}</strong> unit(s)
            </span>
            <span className="text-slate-500 dark:text-slate-400 tabular-nums">
              Share of makespan:{' '}
              {(((hovered.endTime - hovered.startTime) / totalSpan) * 100).toFixed(1)}%
            </span>
          </div>
        ) : (
          <span className="text-slate-500 dark:text-slate-400">
            Hover over any timeline block to inspect exact start time, end time, duration, and CPU share.
          </span>
        )}
      </div>

      {/* Scrollable timeline track */}
      <div className="overflow-x-auto pb-2 -mx-1 px-1">
        <div style={{ width: `${minTrackWidth}px` }} className="min-w-full relative select-none">
          {/* Optional playhead indicator for step-by-step view */}
          {highlightTime !== null && highlightTime >= startMin && highlightTime <= endMax && (
            <div
              className="absolute top-0 bottom-6 w-0.5 bg-amber-500 z-20 pointer-events-none transition-all duration-300"
              style={{ left: `${((highlightTime - startMin) / totalSpan) * 100}%` }}
            >
              <span className="absolute -top-5 -translate-x-1/2 rounded bg-amber-500 text-slate-950 font-mono text-[10px] font-bold px-1.5 py-0.5 whitespace-nowrap">
                t={highlightTime}
              </span>
            </div>
          )}

          {/* Bars */}
          <div className="flex h-16 w-full rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 shadow-inner bg-slate-100 dark:bg-slate-900">
            {segments.map((seg, idx) => {
              const duration = seg.endTime - seg.startTime;
              const widthPct = (duration / totalSpan) * 100;
              const color = getProcessColor(seg.processId);
              const isHighlighted = activeSegmentIndex === idx;
              const isDimmed = activeSegmentIndex !== null && activeSegmentIndex !== idx;

              return (
                <div
                  key={`${seg.processId}-${seg.startTime}-${idx}`}
                  onMouseEnter={() => setHovered(seg)}
                  onMouseLeave={() => setHovered(null)}
                  style={{
                    width: `${widthPct}%`,
                    minWidth: '28px',
                    backgroundColor: seg.isIdle ? undefined : color.bg,
                  }}
                  className={`relative flex flex-col items-center justify-center border-r last:border-r-0 border-white/40 dark:border-slate-950/60 transition-all duration-200 cursor-pointer ${
                    seg.isIdle
                      ? 'gantt-idle-pattern text-slate-600 dark:text-slate-300'
                      : 'text-white'
                  } ${
                    isHighlighted
                      ? 'ring-2 ring-inset ring-white dark:ring-amber-300 z-10 brightness-110'
                      : ''
                  } ${isDimmed ? 'opacity-40' : 'hover:brightness-110'}`}
                >
                  <span className="text-xs sm:text-sm font-bold tracking-tight truncate px-1">
                    {seg.isIdle ? 'Idle' : seg.processId}
                  </span>
                  {duration >= 2 && (
                    <span
                      className={`text-[10px] font-mono tabular-nums ${
                        seg.isIdle ? 'text-slate-500 dark:text-slate-400' : 'text-white/80'
                      }`}
                    >
                      {duration}u
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Time axis ticks */}
          <div className="relative h-7 mt-1.5">
            {segments.map((seg, idx) => {
              const leftPct = ((seg.startTime - startMin) / totalSpan) * 100;
              return (
                <div
                  key={`tick-${idx}-${seg.startTime}`}
                  style={{ left: `${leftPct}%` }}
                  className="absolute top-0 flex flex-col items-center -translate-x-1/2"
                >
                  <div className="w-px h-1.5 bg-slate-400 dark:bg-slate-600" />
                  <span className="text-[11px] font-mono font-medium text-slate-600 dark:text-slate-400 tabular-nums mt-0.5">
                    {seg.startTime}
                  </span>
                </div>
              );
            })}
            <div
              style={{ left: '100%' }}
              className="absolute top-0 flex flex-col items-center -translate-x-1/2"
            >
              <div className="w-px h-1.5 bg-slate-400 dark:bg-slate-600" />
              <span className="text-[11px] font-mono font-medium text-slate-600 dark:text-slate-400 tabular-nums mt-0.5">
                {endMax}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-3 text-xs">
        <span className="font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500 mr-1">
          Legend
        </span>
        {legendIds.map((pid) => (
          <span
            key={pid}
            className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 font-medium text-slate-700 dark:text-slate-200"
          >
            <span
              className="w-2.5 h-2.5 rounded-sm"
              style={{ backgroundColor: getProcessColor(pid).bg }}
            />
            {pid}
          </span>
        ))}
        {hasIdle && (
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 font-medium text-slate-600 dark:text-slate-300">
            <span className="w-2.5 h-2.5 rounded-sm border border-slate-400 gantt-idle-pattern" />
            CPU Idle
          </span>
        )}
      </div>
    </div>
  );
}
