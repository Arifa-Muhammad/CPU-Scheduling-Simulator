# CPU Scheduling Algorithms Guide

This document explains each of the six algorithms implemented in `backend/src/algorithms/`.

---

## 1. FCFS — First Come First Serve (`FCFS`)

- **Mode**: Non-Preemptive
- **Implementation**: Reuses the original `runFcfs()` and `buildFcfsGantt()` functions directly inside `FcfsScheduler`.
- **Rule**: Processes execute in strict order of arrival time.
- **Tie-Breaking**: Equal arrival times preserve input order (`std::stable_sort`).
- **CPU Idle**: Advances clock directly to the next process's arrival time and emits an idle segment.
- **Strength**: Simple, zero starvation, low scheduling overhead.
- **Weakness**: Convoy effect — short jobs wait behind a long job that arrived first.

---

## 2. SJF — Shortest Job First (`SJF`)

- **Mode**: Non-Preemptive
- **Rule**: At each dispatch boundary, select the arrived uncompleted process with the smallest `burstTime`.
- **Tie-Breaking**: Earlier `arrivalTime`, then input order.
- **Strength**: Optimal average waiting time among non-preemptive algorithms.
- **Weakness**: Requires knowing burst times in advance; long processes can starve.

---

## 3. SRTF — Shortest Remaining Time First (`SRTF`)

- **Mode**: Preemptive
- **Rule**: Always run the arrived process with the smallest `remainingTime`. If a newly arriving process has a strictly shorter remaining time than the active process, the active process is preempted immediately.
- **Tie-Breaking**: Keeps the currently running process on ties to avoid unnecessary context switches; otherwise chooses earlier `arrivalTime`, then input order.
- **Implementation Detail**: Event-driven jumping to `min(completionTime, nextArrivalTime)` ensures correctness even for very large burst times.
- **First Start Time**: `startTime` is only recorded the *first* time a process receives the CPU, so `RT` stays accurate after preemption.

---

## 4. Priority Scheduling — Non-Preemptive (`PRIORITY_NP`)

- **Mode**: Non-Preemptive
- **Rule**: Pick the arrived process with the highest priority and run it to completion.
- **Convention**: Configurable via `lowerNumberIsHigherPriority` (default: `true`, meaning `1` outranks `2`). Supports negative, zero, and positive integer priorities.
- **Tie-Breaking**: Earlier `arrivalTime`, then input order.
- **Weakness**: Low-priority jobs can starve indefinitely without aging.

---

## 5. Priority Scheduling — Preemptive (`PRIORITY_P`)

- **Mode**: Preemptive
- **Rule**: Immediately preempt the running process whenever a newly arrived process has strictly higher priority.
- **Tie-Breaking**: Retains the currently running process on equal priority to prevent thrashing.
- **Metrics**: Retains first `startTime` for `RT`, merges contiguous slices for the same process.

---

## 6. Round Robin (`RR`)

- **Mode**: Preemptive (time-sliced)
- **Rule**: Maintains a FIFO ready queue. Each dequeued process executes for `min(timeQuantum, remainingTime)`.
- **Critical Arrival Ordering Rule**: Newly arrived processes with `arrivalTime <= currentTime` are enqueued **before** the preempted process is pushed back to the tail of the ready queue (matching standard OS textbooks such as Silberschatz, Galvin, and Gagne).
- **Gantt Representation**: Every time slice is kept as a separate Gantt segment so users can visually inspect quantum allocation.
- **Trade-Off**: Small quantum gives fast response time but many context switches; very large quantum degenerates to FCFS.
