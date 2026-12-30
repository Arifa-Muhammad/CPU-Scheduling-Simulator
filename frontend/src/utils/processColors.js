const PALETTE = [
  { bg: '#2563eb', soft: 'rgba(37, 99, 235, 0.14)', border: '#1d4ed8', text: '#ffffff' },   // Blue
  { bg: '#7c3aed', soft: 'rgba(124, 58, 237, 0.14)', border: '#6d28d9', text: '#ffffff' },  // Violet
  { bg: '#0d9488', soft: 'rgba(13, 148, 136, 0.14)', border: '#0f766e', text: '#ffffff' },  // Teal
  { bg: '#ea580c', soft: 'rgba(234, 88, 12, 0.14)', border: '#c2410c', text: '#ffffff' },   // Orange
  { bg: '#db2777', soft: 'rgba(219, 39, 119, 0.14)', border: '#be185d', text: '#ffffff' },  // Pink
  { bg: '#0891b2', soft: 'rgba(8, 145, 178, 0.14)', border: '#0e7490', text: '#ffffff' },   // Cyan
  { bg: '#65a30d', soft: 'rgba(101, 163, 13, 0.14)', border: '#4d7c0f', text: '#ffffff' },  // Lime
  { bg: '#4f46e5', soft: 'rgba(79, 70, 229, 0.14)', border: '#4338ca', text: '#ffffff' },   // Indigo
  { bg: '#d97706', soft: 'rgba(217, 119, 6, 0.14)', border: '#b45309', text: '#ffffff' },   // Amber
  { bg: '#dc2626', soft: 'rgba(220, 38, 38, 0.14)', border: '#b91c1c', text: '#ffffff' },   // Red
];

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getProcessColor(processId) {
  if (!processId || processId === 'IDLE') {
    return {
      bg: '#94a3b8',
      soft: 'rgba(148, 163, 184, 0.18)',
      border: '#64748b',
      text: '#475569',
    };
  }
  const match = String(processId).match(/(\d+)$/);
  if (match) {
    const num = Math.max(0, parseInt(match[1], 10) - 1);
    return PALETTE[num % PALETTE.length];
  }
  return PALETTE[hashString(String(processId)) % PALETTE.length];
}
