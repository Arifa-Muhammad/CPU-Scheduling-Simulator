#pragma once

#include "core/Metrics.hpp"
#include "models/Process.hpp"
#include "models/Schedule.hpp"

#include <map>
#include <string>
#include <vector>

namespace scheduler {

struct SimulationConfig {
    std::string algorithm = "FCFS";
    int timeQuantum = 2;
    bool lowerNumberIsHigherPriority = true;
};

// One discrete event/slice in the step-by-step simulation timeline.
// Built directly from the real scheduling engine decisions.
struct SimulationStep {
    int stepIndex = 0;
    int time = 0;
    int endTime = 0;
    std::string eventType;        // "DISPATCH", "PREEMPT", "TIME_SLICE", "IDLE", "COMPLETE"
    std::string cpuState;         // "RUNNING" or "IDLE"
    int runningProcessId = 0;     // 0 when idle
    bool hasRunningProcess = false;
    std::vector<int> readyQueue;
    std::map<int, int> remainingTimes; // processId -> remaining burst time at decision point
    std::vector<int> completedProcesses;
    std::string explanation;
};

struct ExtendedMetrics {
    ScheduleMetrics base;
    int firstArrivalTime = 0;
    int totalExecutionTime = 0; // max completion time
    int contextSwitches = 0;
};

struct SimulationResult {
    bool success = false;
    std::string algorithm;
    std::string algorithmName;
    bool preemptive = false;
    int timeQuantum = 0;
    bool lowerNumberIsHigherPriority = true;

    std::vector<Process> processes;          // computed CT, TAT, WT, RT, startTime
    std::vector<int> executionOrder;         // numeric process IDs in dispatch order (each slice/dispatch)
    std::vector<GanttSegment> segments;      // actual CPU timeline segments (preserved contract)
    std::vector<SimulationStep> steps;       // educational step-by-step trace
    ExtendedMetrics metrics;
    std::string summary;
    std::string error;
};

// Helper to convert internal numeric ID to display label using optional mapping.
inline std::string resolveLabel(int numericId, const std::map<int, std::string>& idToLabel) {
    auto it = idToLabel.find(numericId);
    if (it != idToLabel.end()) {
        return it->second;
    }
    return "P" + std::to_string(numericId);
}

} // namespace scheduler
