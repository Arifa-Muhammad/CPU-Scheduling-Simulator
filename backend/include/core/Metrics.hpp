#pragma once

#include "models/Process.hpp"

#include <vector>

// Summary of a finished schedule.
//
// The workload window starts at the earliest arrival and ends at the
// latest completion. Idle time before the first arrival is outside that
// window, because the CPU had no job to run yet. Idle gaps after the
// first arrival (the CPU waiting for the next process) do count.
//
//   makespan        = max(completion time) - min(arrival time)
//   idle time       = makespan - sum(burst time)
//   CPU utilization = sum(burst time) / makespan * 100
//   throughput      = process count / makespan
//   averages        = arithmetic mean of TAT, WT, and RT

struct ScheduleMetrics {
    double averageTurnaroundTime;
    double averageWaitingTime;
    double averageResponseTime;
    double cpuUtilization; // percent, 0 to 100
    double throughput;     // processes per time unit
    int totalBusyTime;
    int makespan;
    int idleTime;

    ScheduleMetrics()
        : averageTurnaroundTime(0.0),
          averageWaitingTime(0.0),
          averageResponseTime(0.0),
          cpuUtilization(0.0),
          throughput(0.0),
          totalBusyTime(0),
          makespan(0),
          idleTime(0) {}
};

// Requires each process to already have CT, TAT, WT, and RT filled in.
ScheduleMetrics computeMetrics(const std::vector<Process>& processes);
