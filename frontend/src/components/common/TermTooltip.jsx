import { HelpCircle } from 'lucide-react';
import { useState } from 'react';

export function TermTooltip({ text, label }) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={label || 'Explanation'}
        className="ml-1 text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors focus:outline-none"
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>
      {open && (
        <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-30 w-56 rounded-lg bg-slate-900 dark:bg-slate-800 px-3 py-2 text-xs font-normal normal-case tracking-normal text-slate-100 shadow-lg border border-slate-700 leading-relaxed">
          {text}
        </span>
      )}
    </span>
  );
}
