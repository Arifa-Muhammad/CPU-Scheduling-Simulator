#include "algorithms/Schedulers.hpp"

#include <algorithm>
#include <limits>
#include <sstream>

namespace scheduler {

SimulationResult SrtfScheduler::run(
    const std::vector<Process>& inputProcesses,
    const SimulationConfig& config,
    const std::map<int, std::string>& idToLabel) const {
    SimulationResult result;
    std::vector<Process> processes = inputProcesses;
    const std::size_t count = processes.size();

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

        // Select the process with the shortest remaining time.
        // On a tie, keep the currently running process to avoid unnecessary context switches.
        std::stable_sort(ready.begin(), ready.end(), [&](std::size_t a, std::size_t b) {
            if (processes[a].remainingTime != processes[b].remainingTime) {
                return processes[a].remainingTime < processes[b].remainingTime;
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

        // Event-driven jump: run until either this process finishes or a new process arrives.
        const int finishTime = currentTime + chosen.remainingTime;
        const int nextEvent = std::min(finishTime, nextArrival);
        const int runDuration = nextEvent - currentTime;

        // Only emit a step when the active process starts, changes/preempts, or resumes after idle.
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
                    << " (remaining=" << chosen.remainingTime << ") preempts "
                    << resolveLabel(prev.id, idToLabel) << " (remaining=" << prev.remainingTime
                    << ") because SRTF always executes the process with the shortest remaining time.";
            } else {
                oss << "At time " << currentTime << ", SRTF selects " << resolveLabel(chosen.id, idToLabel)
                    << " (remaining=" << chosen.remainingTime << ")";
                if (ready.size() > 1) {
                    oss << " from " << ready.size() << " ready processes (";
                    for (std::size_t r = 0; r < ready.size(); ++r) {
                        if (r > 0) oss << ", ";
                        oss << resolveLabel(processes[ready[r]].id, idToLabel)
                            << "=" << processes[ready[r]].remainingTime;
                    }
                    oss << ").";
                } else {
                    oss << " as the only ready process.";
                }
            }
            step.explanation = oss.str();
            result.steps.push_back(step);
        } else if (!result.steps.empty() && result.steps.back().runningProcessId == chosen.id) {
            // Extend the endTime of the merged running slice so the timeline stays aligned with Gantt blocks.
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
        doneStep.explanation = "All processes have finished execution under SRTF.";
        result.steps.push_back(doneStep);
    }

    finalizeResult(result, id(), name(), isPreemptive(), config, processes, segments);

    std::ostringstream summary;
    summary << "SRTF (Preemptive SJF) completed " << processes.size()
            << " process(es) at t=" << result.metrics.totalExecutionTime
            << " with " << result.metrics.contextSwitches << " context switch(es).";
    result.summary = summary.str();
    return result;
}

} // namespace scheduler
