#include "algorithms/Schedulers.hpp"

#include <algorithm>
#include <limits>
#include <sstream>

namespace scheduler {

namespace {
bool hasHigherPriority(int a, int b, bool lowerIsHigher) {
    return lowerIsHigher ? (a < b) : (a > b);
}
} // namespace

SimulationResult PriorityPScheduler::run(
    const std::vector<Process>& inputProcesses,
    const SimulationConfig& config,
    const std::map<int, std::string>& idToLabel) const {
    SimulationResult result;
    std::vector<Process> processes = inputProcesses;
    const std::size_t count = processes.size();
    const bool lowerIsHigher = config.lowerNumberIsHigherPriority;

    std::map<int, int> remaining;
    for (std::size_t i = 0; i < count; ++i) {
        processes[i].remainingTime = processes[i].burstTime;
        processes[i].startTime = -1;
        processes[i].completionTime = 0;
        processes[i].turnaroundTime = 0;
        processes[i].waitingTime = 0;
        processes[i].responseTime = 0;
        remaining[processes[i].id] = processes[i].burstTime;
    }

    std::vector<bool> done(count, false);
    std::vector<int> completed;
    std::vector<GanttSegment> segments;

    int currentTime = 0;
    if (count > 0) {
        int minArrival = processes[0].arrivalTime;
        for (std::size_t i = 1; i < count; ++i) {
            minArrival = std::min(minArrival, processes[i].arrivalTime);
        }
        currentTime = minArrival;
    }

    std::size_t finished = 0;
    int stepIdx = 0;
    int activeIdx = -1;

    while (finished < count) {
        std::vector<std::size_t> ready;
        int nextArrival = std::numeric_limits<int>::max();

        for (std::size_t i = 0; i < count; ++i) {
            if (done[i]) {
                continue;
            }
            if (processes[i].arrivalTime <= currentTime) {
                ready.push_back(i);
            } else {
                nextArrival = std::min(nextArrival, processes[i].arrivalTime);
            }
        }

        if (ready.empty()) {
            SimulationStep idleStep;
            idleStep.stepIndex = stepIdx++;
            idleStep.time = currentTime;
            idleStep.endTime = nextArrival;
            idleStep.eventType = "IDLE";
            idleStep.cpuState = "IDLE";
            idleStep.hasRunningProcess = false;
            idleStep.remainingTimes = remaining;
            idleStep.completedProcesses = completed;
            std::ostringstream oss;
            oss << "From time " << currentTime << " to " << nextArrival
                << ", no process is ready. The CPU remains idle.";
            idleStep.explanation = oss.str();
            result.steps.push_back(idleStep);

            appendSegment(segments, true, 0, currentTime, nextArrival, true);
            currentTime = nextArrival;
            activeIdx = -1;
            continue;
        }

        // On equal priority, prefer the currently running process to prevent thrashing.
        std::stable_sort(ready.begin(), ready.end(), [&](std::size_t a, std::size_t b) {
            if (processes[a].priority != processes[b].priority) {
                return hasHigherPriority(processes[a].priority, processes[b].priority, lowerIsHigher);
            }
            const bool aActive = (static_cast<int>(a) == activeIdx);
            const bool bActive = (static_cast<int>(b) == activeIdx);
            if (aActive != bActive) {
                return aActive;
            }
            if (processes[a].arrivalTime != processes[b].arrivalTime) {
                return processes[a].arrivalTime < processes[b].arrivalTime;
            }
            return a < b;
        });

        const std::size_t chosenIdx = ready[0];
        Process& chosen = processes[chosenIdx];
        const bool preempted = (activeIdx != -1 && activeIdx != static_cast<int>(chosenIdx) && !done[static_cast<std::size_t>(activeIdx)]);
        const int previousActive = activeIdx;
        activeIdx = static_cast<int>(chosenIdx);

        if (chosen.startTime == -1) {
            chosen.startTime = currentTime;
            chosen.responseTime = chosen.startTime - chosen.arrivalTime;
        }

        const int finishTime = currentTime + chosen.remainingTime;
        const int nextEvent = std::min(finishTime, nextArrival);
        const int runDuration = nextEvent - currentTime;

        const bool newSlice = (segments.empty() || segments.back().idle || segments.back().processId != chosen.id);
        if (newSlice) {
            SimulationStep step;
            step.stepIndex = stepIdx++;
            step.time = currentTime;
            step.endTime = nextEvent;
            step.eventType = preempted ? "PREEMPT" : "DISPATCH";
            step.cpuState = "RUNNING";
            step.hasRunningProcess = true;
            step.runningProcessId = chosen.id;
            step.remainingTimes = remaining;
            step.completedProcesses = completed;
            for (std::size_t r = 1; r < ready.size(); ++r) {
                step.readyQueue.push_back(processes[ready[r]].id);
            }

            std::ostringstream oss;
            if (preempted) {
                const Process& prev = processes[static_cast<std::size_t>(previousActive)];
                oss << "At time " << currentTime << ", " << resolveLabel(chosen.id, idToLabel)
                    << " (priority=" << chosen.priority << ") preempts "
                    << resolveLabel(prev.id, idToLabel) << " (priority=" << prev.priority
                    << ", remaining=" << prev.remainingTime << ") under the "
                    << (lowerIsHigher ? "lower number = higher priority" : "higher number = higher priority")
                    << " convention.";
            } else {
                oss << "At time " << currentTime << ", Preemptive Priority selects "
                    << resolveLabel(chosen.id, idToLabel) << " (priority=" << chosen.priority
                    << ", remaining=" << chosen.remainingTime << ").";
            }
            step.explanation = oss.str();
            result.steps.push_back(step);
        } else if (!result.steps.empty() && result.steps.back().runningProcessId == chosen.id) {
            result.steps.back().endTime = nextEvent;
        }

        appendSegment(segments, false, chosen.id, currentTime, nextEvent, true);
        chosen.remainingTime -= runDuration;
        remaining[chosen.id] = chosen.remainingTime;
        currentTime = nextEvent;

        if (chosen.remainingTime == 0) {
            chosen.completionTime = currentTime;
            chosen.turnaroundTime = chosen.completionTime - chosen.arrivalTime;
            chosen.waitingTime = chosen.turnaroundTime - chosen.burstTime;
            done[chosenIdx] = true;
            completed.push_back(chosen.id);
            ++finished;
            activeIdx = -1;
        }
    }

    if (!segments.empty()) {
        SimulationStep doneStep;
        doneStep.stepIndex = stepIdx;
        doneStep.time = currentTime;
        doneStep.endTime = currentTime;
        doneStep.eventType = "COMPLETE";
        doneStep.cpuState = "IDLE";
        doneStep.hasRunningProcess = false;
        doneStep.remainingTimes = remaining;
        doneStep.completedProcesses = completed;
        doneStep.explanation = "All processes have finished execution under Preemptive Priority Scheduling.";
        result.steps.push_back(doneStep);
    }

    finalizeResult(result, id(), name(), isPreemptive(), config, processes, segments);

    std::ostringstream summary;
    summary << "Priority (Preemptive) ran using "
            << (lowerIsHigher ? "lower number = higher priority" : "higher number = higher priority")
            << ", finishing at t=" << result.metrics.totalExecutionTime
            << " with " << result.metrics.contextSwitches << " context switch(es).";
    result.summary = summary.str();
    return result;
}

} // namespace scheduler
