export const SAMPLE_DATASETS = [
  {
    id: 'balanced',
    name: 'Balanced Starter Set',
    description: 'Prompt baseline dataset (4 processes, staggered arrivals, mixed priorities).',
    recommendedQuantum: 2,
    processes: [
      { id: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
      { id: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
      { id: 'P3', arrivalTime: 2, burstTime: 8, priority: 3 },
      { id: 'P4', arrivalTime: 3, burstTime: 6, priority: 2 },
    ],
  },
  {
    id: 'srtf-classic',
    name: 'SRTF Preemption Classic',
    description: 'Textbook dataset highlighting preemption when shorter jobs arrive mid-execution.',
    recommendedQuantum: 2,
    processes: [
      { id: 'P1', arrivalTime: 0, burstTime: 8, priority: 3 },
      { id: 'P2', arrivalTime: 1, burstTime: 4, priority: 1 },
      { id: 'P3', arrivalTime: 2, burstTime: 9, priority: 4 },
      { id: 'P4', arrivalTime: 3, burstTime: 5, priority: 2 },
    ],
  },
  {
    id: 'convoy-effect',
    name: 'Convoy Effect Demo',
    description: 'A long job arrives first followed by short jobs — shows why FCFS lags behind SJF.',
    recommendedQuantum: 3,
    processes: [
      { id: 'P1', arrivalTime: 0, burstTime: 16, priority: 3 },
      { id: 'P2', arrivalTime: 1, burstTime: 2, priority: 1 },
      { id: 'P3', arrivalTime: 2, burstTime: 3, priority: 2 },
      { id: 'P4', arrivalTime: 3, burstTime: 1, priority: 1 },
    ],
  },
  {
    id: 'idle-gaps',
    name: 'CPU Idle Gaps',
    description: 'Sparse arrival times that force the CPU into idle segments between bursts.',
    recommendedQuantum: 2,
    processes: [
      { id: 'P1', arrivalTime: 0, burstTime: 3, priority: 2 },
      { id: 'P2', arrivalTime: 6, burstTime: 4, priority: 1 },
      { id: 'P3', arrivalTime: 12, burstTime: 2, priority: 3 },
      { id: 'P4', arrivalTime: 13, burstTime: 5, priority: 2 },
    ],
  },
  {
    id: 'priority-clash',
    name: 'Priority & Tie-Break',
    description: 'Multiple urgent jobs arrive while lower-priority work is running.',
    recommendedQuantum: 2,
    processes: [
      { id: 'P1', arrivalTime: 0, burstTime: 7, priority: 3 },
      { id: 'P2', arrivalTime: 2, burstTime: 4, priority: 1 },
      { id: 'P3', arrivalTime: 4, burstTime: 2, priority: 2 },
      { id: 'P4', arrivalTime: 4, burstTime: 3, priority: 2 },
      { id: 'P5', arrivalTime: 6, burstTime: 1, priority: 0 },
    ],
  },
];
