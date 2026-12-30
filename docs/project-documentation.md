# CPU Scheduling Simulator — Project Documentation

## 1. Overview

**CPU Scheduler OS Studio** is a full-stack academic and portfolio-quality Operating Systems web application that demonstrates how six classical CPU scheduling algorithms operate internally.

Unlike browser-only mock simulators, every calculation, timeline segment, preemption decision, context switch count, and performance metric is computed by a **C++17 scheduling engine** exposed over a lightweight **REST API**.

---

## 2. System Architecture

```text
React Frontend (Vite + Tailwind + Recharts + Axios)
        │  JSON over HTTP (/api/*)
        ▼
C++17 REST Controller (cpp-httplib + nlohmann/json)
        │  Validates JSON & delegates
        ▼
SimulationService (decoupled business logic layer)
        │  Dispatches via IScheduler interface
        ▼
Core Scheduling Engine (FCFS, SJF, SRTF, Priority NP, Priority P, Round Robin)
        │  Reuses original Process, GanttSegment, Metrics, Timeline, runFcfs
        ▼
Structured JSON Response (segments + processResults + steps + metrics)
```

### Key Architectural Decisions

1. **Preservation of Existing Code**: The original `Process.hpp`, `Schedule.hpp` (`GanttSegment`), `Metrics.hpp/.cpp`, `Timeline.hpp/.cpp`, `fcfs.hpp/.cpp`, and interactive CLI (`main.cpp` → `backend/src/cli_main.cpp`) are preserved and directly compiled into `scheduler_core`.
2. **Engine Separation**: `scheduler_core` is built as a standalone static C++ library with zero dependency on HTTP or sockets. Both the REST API (`scheduler_api`), the CLI (`scheduler_cli`), and automated tests (`scheduler_tests`) link against it.
3. **Self-Contained Third-Party Headers**: `cpp-httplib` v0.15.3 and `nlohmann/json` v3.11.3 are vendored under `backend/third_party/`, so building requires only CMake and a C++17 compiler on Linux, macOS, or Windows.
4. **Single Source of Truth**: The React frontend never computes scheduling decisions. Even the Step-by-Step Replay player renders backend-generated `SimulationStep` events directly.
5. **No Global Mutable State**: Each simulation request executes on local copies of the submitted process list, making concurrent independent HTTP requests safe.

---

## 3. Directory Structure

```text
CPU_scheduling/
├── backend/
│   ├── CMakeLists.txt
│   ├── third_party/
│   │   ├── httplib.h
│   │   └── nlohmann/json.hpp
│   ├── include/
│   │   ├── algorithms/       (IScheduler.hpp, Schedulers.hpp, fcfs.hpp)
│   │   ├── controllers/      (ScheduleController.hpp)
│   │   ├── core/             (Metrics.hpp, Timeline.hpp)
│   │   ├── models/           (Process.hpp, Schedule.hpp, AlgorithmInfo.hpp, SimulationTypes.hpp)
│   │   ├── services/         (SimulationService.hpp)
│   │   └── utils/            (Validator.hpp, JsonSerializer.hpp)
│   ├── src/
│   │   ├── algorithms/       (fcfs.cpp + 6 scheduler classes + SchedulerHelpers.cpp)
│   │   ├── controllers/      (ScheduleController.cpp)
│   │   ├── core/             (Metrics.cpp, Timeline.cpp)
│   │   ├── services/         (SimulationService.cpp)
│   │   ├── utils/            (Validator.cpp, JsonSerializer.cpp)
│   │   ├── cli_main.cpp      (preserved interactive CLI)
│   │   └── main.cpp          (REST API server entrypoint)
│   └── tests/
│       └── test_scheduler.cpp
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── vite.config.js
│   └── src/
│       ├── context/          (ThemeContext, SimulationContext)
│       ├── services/         (api.js)
│       ├── utils/            (processColors, sampleDatasets, exportUtils)
│       ├── components/
│       │   ├── common/       (MetricCard, EmptyState, TermTooltip, BackendStatusBadge)
│       │   ├── layout/       (AppLayout, Logo)
│       │   ├── forms/        (ProcessModalForm)
│       │   ├── simulation/   (GanttChart, StepByStepPlayer, ProcessResultTable)
│       │   └── charts/       (ComparisonCharts)
│       ├── pages/            (Landing, Dashboard, ProcessInput, Results, Compare, Learn)
│       ├── App.jsx
│       └── main.jsx
├── docs/
│   ├── project-documentation.md
│   ├── algorithms.md
│   └── api-documentation.md
├── .gitignore
└── README.md
```

---

## 4. Metrics Convention

Matching the original project's [`Metrics.cpp`](../backend/src/core/Metrics.cpp):

- `Turnaround Time (TAT) = CT − AT`
- `Waiting Time (WT) = TAT − BT`
- `Response Time (RT) = First Start Time − AT` (always keeps the *first* CPU dispatch time even if preempted later)
- `Makespan = max(CT) − min(AT)` (idle time before the very first process arrives is excluded; idle gaps between processes are included)
- `Total Busy Time = sum(BT)`
- `Idle Time = Makespan − Total Busy Time`
- `CPU Utilization = (Total Busy Time / Makespan) × 100%`
- `Throughput = Process Count / Makespan`
- `Context Switches`: count of transitions from one non-idle running process directly to a different non-idle process
