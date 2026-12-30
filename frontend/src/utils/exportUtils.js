import { getProcessColor } from './processColors';

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportProcessesJson(processes) {
  const blob = new Blob([JSON.stringify(processes, null, 2)], { type: 'application/json' });
  triggerDownload(blob, 'cpu-processes.json');
}

export function exportResultsCsv(result) {
  if (!result || !result.processResults) return;
  const headers = [
    'Process',
    'Arrival Time',
    'Burst Time',
    'Priority',
    'First Start Time',
    'Completion Time',
    'Turnaround Time',
    'Waiting Time',
    'Response Time',
  ];
  const rows = result.processResults.map((p) => [
    p.id,
    p.arrivalTime,
    p.burstTime,
    p.priority,
    p.startTime,
    p.completionTime,
    p.turnaroundTime,
    p.waitingTime,
    p.responseTime,
  ]);
  rows.push([]);
  rows.push(['Algorithm', result.algorithmName || result.algorithm]);
  rows.push(['Average Waiting Time', result.metrics.averageWaitingTime]);
  rows.push(['Average Turnaround Time', result.metrics.averageTurnaroundTime]);
  rows.push(['Average Response Time', result.metrics.averageResponseTime]);
  rows.push(['CPU Utilization (%)', result.metrics.cpuUtilization]);
  rows.push(['Throughput (proc/unit)', result.metrics.throughput]);
  rows.push(['Makespan', result.metrics.makespan]);
  rows.push(['Idle Time', result.metrics.idleTime]);
  rows.push(['Context Switches', result.metrics.contextSwitches]);

  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  triggerDownload(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), `schedule-${result.algorithm.toLowerCase()}.csv`);
}

export function exportGanttPng(result) {
  if (!result || !result.segments || result.segments.length === 0) return;
  const segments = result.segments;
  const startMin = segments[0].startTime;
  const endMax = segments[segments.length - 1].endTime;
  const span = Math.max(1, endMax - startMin);

  const paddingX = 48;
  const chartWidth = Math.max(820, span * 42);
  const width = chartWidth + paddingX * 2;
  const height = 220;
  const barY = 78;
  const barH = 68;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, width, height);

  // Header
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 18px Inter, system-ui, sans-serif';
  ctx.fillText(`Gantt Chart — ${result.algorithmName || result.algorithm}`, paddingX, 38);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px Inter, system-ui, sans-serif';
  ctx.fillText(
    `Avg WT: ${result.metrics.averageWaitingTime}  |  Avg TAT: ${result.metrics.averageTurnaroundTime}  |  Avg RT: ${result.metrics.averageResponseTime}  |  CPU Util: ${result.metrics.cpuUtilization}%`,
    paddingX,
    58
  );

  // Segments
  segments.forEach((seg) => {
    const x = paddingX + ((seg.startTime - startMin) / span) * chartWidth;
    const w = Math.max(2, ((seg.endTime - seg.startTime) / span) * chartWidth);

    if (seg.isIdle) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x, barY, w, barH);
      ctx.strokeStyle = '#475569';
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(x + 0.5, barY + 0.5, w - 1, barH - 1);
      ctx.setLineDash([]);
      ctx.fillStyle = '#94a3b8';
    } else {
      const color = getProcessColor(seg.processId);
      ctx.fillStyle = color.bg;
      ctx.fillRect(x, barY, w, barH);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, barY, w, barH);
      ctx.fillStyle = '#ffffff';
    }

    if (w >= 26) {
      ctx.font = 'bold 14px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(seg.isIdle ? 'Idle' : seg.processId, x + w / 2, barY + barH / 2);
    }

    // Start tick
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '12px JetBrains Mono, monospace';
    ctx.fillText(String(seg.startTime), x, barY + barH + 10);
  });

  // Final end tick
  ctx.fillText(String(endMax), paddingX + chartWidth, barY + barH + 10);

  canvas.toBlob((blob) => {
    if (blob) {
      triggerDownload(blob, `gantt-${result.algorithm.toLowerCase()}.png`);
    }
  }, 'image/png');
}
