import { RefreshCw, ServerCrash, CheckCircle2 } from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';

export function BackendStatusBadge({ compact = false }) {
  const { backendStatus, refreshBackend } = useSimulation();

  if (backendStatus === 'online') {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-500/25"
        title="C++ Scheduling Engine REST API is connected"
      >
        <CheckCircle2 className="w-3.5 h-3.5" />
        {compact ? 'API Online' : 'C++ Engine Connected'}
      </span>
    );
  }

  if (backendStatus === 'checking') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
        <RefreshCw className="w-3 h-3 animate-spin" />
        Connecting...
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={refreshBackend}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30 hover:bg-rose-100 dark:hover:bg-rose-500/25 transition-colors"
      title="Click to retry connecting to the C++ backend on port 8080"
    >
      <ServerCrash className="w-3.5 h-3.5" />
      API Offline · Retry
    </button>
  );
}
