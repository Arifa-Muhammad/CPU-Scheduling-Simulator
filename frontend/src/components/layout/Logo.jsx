import { Cpu } from 'lucide-react';

export function Logo({ size = 'md' }) {
  const iconBox = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-9 w-9 rounded-lg';
  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span className={`${iconBox} bg-blue-600 dark:bg-blue-500 text-white flex items-center justify-center shadow-sm`}>
        <Cpu className={iconSize} />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-bold text-sm tracking-tight text-slate-900 dark:text-white">
          CPU Scheduler
        </span>
        <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-0.5">
          OS Studio
        </span>
      </span>
    </span>
  );
}
