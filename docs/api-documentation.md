# REST API Documentation

Base URL (local development): `http://localhost:8080`

All endpoints return JSON and include CORS headers (`Access-Control-Allow-Origin: *`).

---

## 1. `GET /api/health`

Checks whether the C++ backend server is running.

### Response `200 OK`
```json
{
  "success": true,
  "status": "ok",
  "service": "CPU Scheduling Simulator API",
  "version": "1.0.0"
}
```

---

## 2. `GET /api/algorithms`

Returns metadata for all six supported scheduling algorithms.

### Response `200 OK`
```json
{
  "success": true,
  "algorithms": [
    {
      "id": "FCFS",
      "name": "First Come First Serve",
      "shortName": "FCFS",
      "preemptive": false,
      "usesPriority": false,
      "usesTimeQuantum": false,
      "description": "...",
      "bestFor": "...",
      "tradeOff": "...",
      "timeComplexity": "O(n log n)"
    }
  ]
}
```

---

## 3. `POST /api/simulate`

Runs a single scheduling simulation and returns Gantt segments, per-process results, step-by-step trace events, summary metrics, and a plain-English summary.

### Request Body
```json
{
  "algorithm": "SRTF",
  "timeQuantum": 2,
  "lowerNumberIsHigherPriority": true,
  "processes": [
    { "id": "P1", "arrivalTime": 0, "burstTime": 8, "priority": 1 },
    { "id": "P2", "arrivalTime": 1, "burstTime": 4, "priority": 1 },
    { "id": "P3", "arrivalTime": 2, "burstTime": 9, "priority": 1 },
    { "id": "P4", "arrivalTime": 3, "burstTime": 5, "priority": 1 }
  ]
}
```

Notes:
- `id` accepts either a string label (`"P1"`) or a positive integer (`1`).
- `priority` is optional (defaults to `1`); any valid integer is accepted.
- `timeQuantum` is required to be a positive integer when `algorithm` is `"RR"`.
- `lowerNumberIsHigherPriority` is optional (defaults to `true`).

### Response `200 OK`
```json
{
  "success": true,
  "algorithm": "SRTF",
  "algorithmName": "Shortest Remaining Time First (Preemptive)",
  "preemptive": true,
  "timeQuantum": 0,
  "lowerNumberIsHigherPriority": true,
  "executionOrder": ["P1", "P2", "P4", "P1", "P3"],
  "segments": [
    { "processId": "P1", "numericId": 1, "startTime": 0, "endTime": 1, "duration": 1, "isIdle": false },
    { "processId": "P2", "numericId": 2, "startTime": 1, "endTime": 5, "duration": 4, "isIdle": false }
  ],
  "processResults": [
    {
      "id": "P1",
      "numericId": 1,
      "arrivalTime": 0,
      "burstTime": 8,
      "priority": 1,
      "startTime": 0,
      "completionTime": 17,
      "turnaroundTime": 17,
      "waitingTime": 9,
      "responseTime": 0
    }
  ],
  "steps": [
    {
      "stepIndex": 0,
      "time": 0,
      "endTime": 1,
      "eventType": "DISPATCH",
      "cpuState": "RUNNING",
      "runningProcessId": "P1",
      "readyQueue": [],
      "remainingTimes": { "P1": 8, "P2": 4, "P3": 9, "P4": 5 },
      "completedProcesses": [],
      "explanation": "At time 0, SRTF selects P1 (remaining=8) as the only ready process."
    }
  ],
  "metrics": {
    "averageWaitingTime": 6.5,
    "averageTurnaroundTime": 13.0,
    "averageResponseTime": 4.25,
    "cpuUtilization": 100.0,
    "throughput": 0.15,
    "totalBusyTime": 26,
    "makespan": 26,
    "idleTime": 0,
    "firstArrivalTime": 0,
    "totalExecutionTime": 26,
    "contextSwitches": 4
  },
  "summary": "SRTF (Preemptive SJF) completed 4 process(es) at t=26 with 4 context switch(es)."
}
```

### Error Response `400 Bad Request`
```json
{
  "success": false,
  "error": "Time quantum must be greater than 0 for Round Robin."
}
```

---

## 4. `POST /api/compare`

Runs multiple algorithms on the exact same workload and returns a complete simulation result for each.

### Request Body
```json
{
  "algorithms": ["FCFS", "SJF", "SRTF", "PRIORITY_NP", "PRIORITY_P", "RR"],
  "timeQuantum": 2,
  "lowerNumberIsHigherPriority": true,
  "processes": [
    { "id": "P1", "arrivalTime": 0, "burstTime": 5, "priority": 2 },
    { "id": "P2", "arrivalTime": 1, "burstTime": 3, "priority": 1 }
  ]
}
```

If `algorithms` is omitted or empty, all six supported algorithms are compared.

### Response `200 OK`
```json
{
  "success": true,
  "results": [ /* Array of full /api/simulate result objects */ ]
}
```
