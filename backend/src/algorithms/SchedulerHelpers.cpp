#include "algorithms/IScheduler.hpp"

#include <algorithm>

namespace scheduler {

void appendSegment(
    std::vector<GanttSegment>& segments,
    bool idle,
    int processId,
    int startTime,
    int endTime,
    bool mergeAdjacent) {
    if (endTime <= startTime) {
        return;
    }

    if (mergeAdjacent && !segments.empty()) {
        GanttSegment& last = segments.back();
        if (last.idle == idle && last.processId == processId && last.endTime == startTime) {
            last.endTime = endTime;
            return;
        }
    }

    GanttSegment seg;
    seg.idle = idle;
    seg.processId = idle ? 0 : processId;
    seg.startTime = startTime;
    seg.endTime = endTime;
    segments.push_back(seg);
}

void finalizeResult(
    SimulationResult& result,
    const std::string& algId,
    const std::string& algName,
    bool preemptive,
    const SimulationConfig& config,
    std::vector<Process>& processes,
    const std::vector<GanttSegment>& segments) {
    result.success = true;
    result.algorithm = algId;
    result.algorithmName = algName;
    result.preemptive = preemptive;
    result.timeQuantum = (algId == "RR") ? config.timeQuantum : 0;
    result.lowerNumberIsHigherPriority = config.lowerNumberIsHigherPriority;
    result.processes = processes;
    result.segments = segments;

    // Reuses the existing computeMetrics function from src/core/Metrics.cpp.
    result.metrics.base = computeMetrics(processes);

    if (!processes.empty()) {
        int minArrival = processes[0].arrivalTime;
        int maxCompletion = processes[0].completionTime;
        for (std::size_t i = 1; i < processes.size(); ++i) {
            minArrival = std::min(minArrival, processes[i].arrivalTime);
            maxCompletion = std::max(maxCompletion, processes[i].completionTime);
        }
        result.metrics.firstArrivalTime = minArrival;
        result.metrics.totalExecutionTime = maxCompletion;
    }

    // Execution order and context switches are derived strictly from real Gantt segments.
    // A context switch is counted whenever the CPU switches from one non-idle process
    // to a different non-idle process.
    int previousPid = -1;
    int switches = 0;
    result.executionOrder.clear();
    for (std::size_t i = 0; i < segments.size(); ++i) {
        const GanttSegment& seg = segments[i];
        if (seg.idle) {
            continue;
        }
        result.executionOrder.push_back(seg.processId);
        if (previousPid != -1 && previousPid != seg.processId) {
            ++switches;
        }
        previousPid = seg.processId;
    }
    result.metrics.contextSwitches = switches;
}

} // namespace scheduler
