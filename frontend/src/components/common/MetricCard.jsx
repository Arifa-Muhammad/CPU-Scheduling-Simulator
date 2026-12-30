import { TermTooltip } from './TermTooltip';

export function MetricCard({ label, value, unit, hint, tooltip, icon: Icon, accent = 'blue' }) {
  const accentMap = {
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',
    violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
    slate: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  };

  return (
    <div className="card p-5 transition-shadow duration-150 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            <span className="truncate">{label}</span>
            {tooltip && <TermTooltip text={tooltip} label={`Explain ${label}`} />}
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
              {value === null || value === undefined ? '—' : value}
            </span>
            {unit && value !== null && value !== undefined && (
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{unit}</span>
            )}
          </div>
          {hint && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">{hint}</p>
          )}
        </div>
        {Icon && (
          <div className={`shrink-0 p-2.5 rounded-lg ${accentMap[accent] || accentMap.blue}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}
