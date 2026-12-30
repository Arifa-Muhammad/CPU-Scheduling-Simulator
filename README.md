# CPU Scheduler OS Studio

A full-stack, interactive, educational **CPU Scheduling Simulator** powered by a **C++17 scheduling engine** and a **React + Vite + Tailwind CSS** dashboard.

Visualize how Operating Systems schedule processes using accurate Gantt charts, step-by-step execution replay with live ready queues, performance analytics, and side-by-side algorithm comparisons.

---

## Features

- **Real C++17 Scheduling Engine** — Single source of truth for all calculations (no fake frontend simulations).
- **Six Classical Scheduling Algorithms**:
  - **FCFS** — First Come First Serve (Non-Preemptive, reusing the original verified implementation)
  - **SJF** — Shortest Job First (Non-Preemptive)
  - **SRTF** — Shortest Remaining Time First (Preemptive)
  - **Priority (NP)** — Non-Preemptive Priority (configurable convention)
  - **Priority (P)** — Preemptive Priority (configurable convention)
  - **Round Robin** — Time-sliced FIFO scheduling with standard arrival-before-requeue ordering
- **Interactive Gantt Chart** — Color-coded horizontal timeline, idle period striping, hover details, time ticks, horizontal scrolling, playhead sync, and PNG export.
- **Step-by-Step Simulation Replay** — Play, pause, resume, reset, scrub, adjust speed, inspect live CPU state, ready queue, remaining burst times, completed processes, and real backend explanations.
- **Algorithm Comparison Dashboard** — Recharts bar charts comparing Average Waiting Time, Turnaround Time, Response Time, and CPU Utilization across selected algorithms on the same dataset.
- **Process Management** — Add, edit, delete, clear, load textbook sample datasets, and import/export JSON.
- **Exportable Results** — Download full metrics tables as CSV and Gantt charts as PNG.
- **Light & Dark Themes** — Persistent theme preference across reloads.
- **Learn Section** — Student-friendly glossary and formula reference.
- **Preserved CLI** — Original terminal simulator builds as `scheduler_cli`.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 6, Tailwind CSS 3, React Router 6, Recharts, Lucide React, Axios |
| **Backend** | C++17, CMake, `cpp-httplib` v0.15.3 (vendored), `nlohmann/json` v3.11.3 (vendored) |
| **Testing** | Automated C++ unit tests (`ctest`) + REST API checks |

---

## Architecture

```text
CPU_scheduling/
├── backend/                # C++17 scheduling library, REST API, preserved CLI, tests
│   ├── include/            # Models, interfaces, services, controllers, utils
│   ├── src/                # Scheduling engine & HTTP server implementation
│   ├── tests/              # Automated algorithm & JSON validation tests
│   ├── third_party/        # Vendored cpp-httplib & nlohmann/json single headers
│   └── CMakeLists.txt
├── frontend/               # React + Vite + Tailwind CSS web application
│   └── src/
│       ├── components/     # Reusable UI, GanttChart, StepByStepPlayer, ComparisonCharts
│       ├── context/        # ThemeContext & SimulationContext
│       ├── pages/          # Landing, Dashboard, Processes, Results, Compare, Learn
│       ├── services/       # Axios API client
│       └── utils/          # Colors, sample datasets, CSV/JSON/PNG exporters
├── docs/                   # Project, algorithm, and REST API documentation
└── README.md
```

---

## Getting Started

### Prerequisites
- **CMake** 3.14+
- **C++17 compiler** (`g++` 9+ on Linux/MinGW, `clang++`, or MSVC)
- **Node.js** 18+ and **npm**

---

### 1. Build & Run the C++ Backend

```bash
cd backend
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build -j4
```

Run the automated C++ unit tests:
```bash
ctest --test-dir build --output-on-failure
```

Start the REST API server (defaults to port `8080`, override with `PORT` env var or CLI arg):
```bash
./build/scheduler_api 8080
```

*(On Windows: `.\build\Release\scheduler_api.exe 8080` or `.\build\scheduler_api.exe 8080` depending on your generator.)*

To run the preserved terminal simulator:
```bash
./build/scheduler_cli
```

---

### 2. Run the React Frontend

Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite automatically proxies `/api/*` requests to `http://localhost:8080`.

To build for production:
```bash
npm run build
```

---

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Backend health check |
| `GET` | `/api/algorithms` | List all 6 supported algorithms & metadata |
| `POST` | `/api/simulate` | Run one scheduling algorithm on a process list |
| `POST` | `/api/compare` | Run multiple algorithms on the same process list |

See [docs/api-documentation.md](docs/api-documentation.md) for full request/response schemas and examples.

---

## Example Simulation

```bash
curl -X POST http://localhost:8080/api/simulate \
  -H "Content-Type: application/json" \
  -d '{
    "algorithm": "SRTF",
    "processes": [
      { "id": "P1", "arrivalTime": 0, "burstTime": 8, "priority": 1 },
      { "id": "P2", "arrivalTime": 1, "burstTime": 4, "priority": 1 },
      { "id": "P3", "arrivalTime": 2, "burstTime": 9, "priority": 1 },
      { "id": "P4", "arrivalTime": 3, "burstTime": 5, "priority": 1 }
    ]
  }'
```

Expected textbook metrics:
- Execution order: `P1 → P2 → P4 → P1 → P3`
- Average Waiting Time: `6.50`
- Average Turnaround Time: `13.00`
- Average Response Time: `4.25`
- CPU Utilization: `100.00%`
- Context Switches: `4`

---

## Documentation

- [Project Architecture & Decisions](docs/project-documentation.md)
- [Scheduling Algorithms Reference](docs/algorithms.md)
- [REST API Specification](docs/api-documentation.md)
