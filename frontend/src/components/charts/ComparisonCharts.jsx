import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';

const BAR_COLORS = ['#2563eb', '#7c3aed', '#0d9488', '#ea580c', '#db2777', '#0891b2'];

const SHORT_LABEL = {
  FCFS: 'FCFS',
  SJF: 'SJF',
  SRTF: 'SRTF',
  PRIORITY_NP: 'Pri (NP)',
  PRIORITY_P: 'Pri (P)',
  RR: 'RR',
};

function MetricBarChart({ title, subtitle, data, dataKey, unit, betterMode = 'low' }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const bestValue =
    data.length > 0
      ? betterMode === 'low'
        ? Math.min(...data.map((d) => d[dataKey]))
        : Math.max(...data.map((d) => d[dataKey]))
      : null;

  return (
    <div className="card p-5">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 8 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={isDark ? '#1e293b' : '#e2e8f0'}
              vertical={false}
            />
            <XAxis
              dataKey="shortLabel"
              tick={{ fill: isDark ? '#94a3b8' : '#475569', fontSize: 12 }}
              axisLine={{ stroke: isDark ? '#334155' : '#cbd5e1' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: isDark ? '#94a3b8' : '#475569', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              unit={unit === '%' ? '%' : ''}
            />
            <Tooltip
              cursor={{ fill: isDark ? 'rgba(51,65,85,0.28)' : 'rgba(226,232,240,0.5)' }}
              contentStyle={{
                backgroundColor: isDark ? '#0f172a' : '#ffffff',
                borderColor: isDark ? '#334155' : '#cbd5e1',
                borderRadius: '10px',
                fontSize: '12px',
                color: isDark ? '#f8fafc' : '#0f172a',
              }}
              formatter={(value) => [`${value}${unit ? ` ${unit}` : ''}`, title]}
              labelFormatter={(_, payload) => payload?.[0]?.payload?.name || ''}
            />
            <Bar dataKey={dataKey} radius={[6, 6, 0, 0]} maxBarSize={56}>
              {data.map((entry, idx) => (
                <Cell
                  key={entry.algorithm}
                  fill={
                    entry[dataKey] === bestValue
                      ? '#10b981'
                      : BAR_COLORS[idx % BAR_COLORS.length]
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function ComparisonCharts({ results }) {
  if (!results || results.length === 0) return null;

  const data = results.map((r) => ({
    algorithm: r.algorithm,
    shortLabel: SHORT_LABEL[r.algorithm] || r.algorithm,
    name: r.algorithmName || r.algorithm,
    avgWaiting: r.metrics.averageWaitingTime,
    avgTurnaround: r.metrics.averageTurnaroundTime,
    avgResponse: r.metrics.averageResponseTime,
    cpuUtilization: r.metrics.cpuUtilization,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <MetricBarChart
        title="Average Waiting Time"
        subtitle="Lower is better (green bar highlights best for this workload)"
        data={data}
        dataKey="avgWaiting"
        unit="units"
        betterMode="low"
      />
      <MetricBarChart
        title="Average Turnaround Time"
        subtitle="Lower is better — total time from arrival to completion"
        data={data}
        dataKey="avgTurnaround"
        unit="units"
        betterMode="low"
      />
      <MetricBarChart
        title="Average Response Time"
        subtitle="Lower is better — wait until first CPU execution"
        data={data}
        dataKey="avgResponse"
        unit="units"
        betterMode="low"
      />
      <MetricBarChart
        title="CPU Utilization"
        subtitle="Higher is better — percentage of makespan spent busy"
        data={data}
        dataKey="cpuUtilization"
        unit="%"
        betterMode="high"
      />
    </div>
  );
}
