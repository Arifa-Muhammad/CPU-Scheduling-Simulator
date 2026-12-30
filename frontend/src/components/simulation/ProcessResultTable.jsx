import { getProcessColor } from '../../utils/processColors';
import { TermTooltip } from '../common/TermTooltip';

export function ProcessResultTable({ processResults }) {
  if (!processResults || processResults.length === 0) return null;

  return (
    <div className="card overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Process Completion Table
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Exact per-process metrics calculated by the C++ scheduling engine
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 dark:bg-[#0f172a] border-b border-slate-200/80 dark:border-slate-800 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            <tr>
              <th className="px-5 py-3">Process</th>
              <th className="px-4 py-3 text-right">
                <span className="inline-flex items-center">
                  AT <TermTooltip text="Arrival Time: when the process enters the ready queue." />
                </span>
              </th>
              <th className="px-4 py-3 text-right">
                <span className="inline-flex items-center">
                  BT <TermTooltip text="Burst Time: total CPU time required by the process." />
                </span>
              </th>
              <th className="px-4 py-3 text-right">Pri</th>
              <th className="px-4 py-3 text-right">
                <span className="inline-flex items-center">
                  Start <TermTooltip text="First Start Time: first moment the process received the CPU." />
                </span>
              </th>
              <th className="px-4 py-3 text-right">
                <span className="inline-flex items-center">
                  CT <TermTooltip text="Completion Time: time at which the process finishes executing." />
                </span>
              </th>
              <th className="px-4 py-3 text-right">
                <span className="inline-flex items-center">
                  TAT <TermTooltip text="Turnaround Time = Completion Time - Arrival Time." />
                </span>
              </th>
              <th className="px-4 py-3 text-right">
                <span className="inline-flex items-center">
                  WT <TermTooltip text="Waiting Time = Turnaround Time - Burst Time." />
                </span>
              </th>
              <th className="px-5 py-3 text-right">
                <span className="inline-flex items-center">
                  RT <TermTooltip text="Response Time = First Start Time - Arrival Time." />
                </span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 tabular-nums">
            {processResults.map((p) => {
              const color = getProcessColor(p.id);
              return (
                <tr
                  key={p.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: color.bg }}
                      />
                      <span className="font-mono">{p.id}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-slate-600 dark:text-slate-300">{p.arrivalTime}</td>
                  <td className="px-4 py-3.5 text-right font-mono text-slate-600 dark:text-slate-300">{p.burstTime}</td>
                  <td className="px-4 py-3.5 text-right font-mono text-slate-600 dark:text-slate-300">{p.priority}</td>
                  <td className="px-4 py-3.5 text-right font-mono text-slate-600 dark:text-slate-300">{p.startTime}</td>
                  <td className="px-4 py-3.5 text-right font-mono font-semibold text-slate-900 dark:text-white">{p.completionTime}</td>
                  <td className="px-4 py-3.5 text-right font-mono text-blue-600 dark:text-blue-400 font-medium">{p.turnaroundTime}</td>
                  <td className="px-4 py-3.5 text-right font-mono text-violet-600 dark:text-violet-400 font-medium">{p.waitingTime}</td>
                  <td className="px-5 py-3.5 text-right font-mono text-emerald-600 dark:text-emerald-400 font-medium">{p.responseTime}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
