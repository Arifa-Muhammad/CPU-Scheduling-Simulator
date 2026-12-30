#pragma once

#include "models/Process.hpp"
#include "models/SimulationTypes.hpp"

#include <map>
#include <string>
#include <vector>

namespace scheduler {

class IScheduler {
public:
    virtual ~IScheduler() = default;

    virtual std::string id() const = 0;
    virtual std::string name() const = 0;
    virtual bool isPreemptive() const = 0;

    virtual SimulationResult run(
        const std::vector<Process>& inputProcesses,
        const SimulationConfig& config,
        const std::map<int, std::string>& idToLabel) const = 0;
};

// Shared helper to finalize derived metrics, context switches, and execution order
// from a completed list of processes and Gantt segments.
void finalizeResult(
    SimulationResult& result,
    const std::string& algId,
    const std::string& algName,
    bool preemptive,
    const SimulationConfig& config,
    std::vector<Process>& processes,
    const std::vector<GanttSegment>& segments);

// Shared helper to append or extend a Gantt segment.
// When mergeAdjacent is true, consecutive blocks for the same process/idle state are merged.
void appendSegment(
    std::vector<GanttSegment>& segments,
    bool idle,
    int processId,
    int startTime,
    int endTime,
    bool mergeAdjacent);

} // namespace scheduler
