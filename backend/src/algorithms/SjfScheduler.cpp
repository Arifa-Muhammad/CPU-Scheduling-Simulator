#include "algorithms/Schedulers.hpp"

#include <algorithm>
#include <limits>
#include <sstream>

namespace scheduler {

SimulationResult SjfScheduler::run(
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
    std::size_t finished = 0;
    int stepIdx = 0;

    // Start at the earliest arrival if no process is ready at t = 0.
    // Matches Timeline.cpp/Metrics.cpp convention (idle before first arrival is outside makespan).
    if (count > 0) {
        int minArrival = processes[0].arrivalTime;
        for (std::size_t i = 1; i < count; ++i) {
            minArrival = std::min(minArrival, processes[i].arrivalTime);
        }
        currentTime = minArrival;
    }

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
                << ", no process is ready. The CPU remains idle until the next arrival.";
            idleStep.explanation = oss.str();
            result.steps.push_back(idleStep);

            appendSegment(segments, true, 0, currentTime, nextArrival, true);
            currentTime = nextArrival;
            continue;
        }

        // Tie-break: smallest burstTime, then earliest arrivalTime, then input order.
        std::stable_sort(ready.begin(), ready.end(), [&](std::size_t a, std::size_t b) {
            if (processes[a].burstTime != processes[b].burstTime) {
                return processes[a].burstTime < processes[b].burstTime;
            }
            if (processes[a].arrivalTime != processes[b].arrivalTime) {
                return processes[a].arrivalTime < processes[b].arrivalTime;
            }
            return a < b;
        });

        const std::size_t chosenIdx = ready[0];
        Process& chosen = processes[chosenIdx];

        SimulationStep step;
        step.stepIndex = stepIdx++;
        step.time = currentTime;
        step.endTime = currentTime + chosen.burstTime;
        step.eventType = "DISPATCH";
        step.cpuState = "RUNNING";
        step.hasRunningProcess = true;
        step.runningProcessId = chosen.id;
        step.remainingTimes = remaining;
        step.completedProcesses = completed;
        for (std::size_t r = 1; r < ready.size(); ++r) {
            step.readyQueue.push_back(processes[ready[r]].id);
        }

        std::ostringstream oss;
        oss << "At time " << currentTime << ", SJF selects " << resolveLabel(chosen.id, idToLabel)
            << " (burst=" << chosen.burstTime << ") ";
        if (ready.size() > 1) {
            oss << "because it has the shortest burst time among " << ready.size() << " ready processes (";
            for (std::size_t r = 0; r < ready.size(); ++r) {
                if (r > 0) oss << ", ";
                oss << resolveLabel(processes[ready[r]].id, idToLabel)
                    << "=" << processes[ready[r]].burstTime;
            }
            oss << ").";
        } else {
            oss << "because it is the only ready process.";
        }
        oss << " It runs non-preemptively until t=" << (currentTime + chosen.burstTime) << ".";
        step.explanation = oss.str();
        result.steps.push_back(step);

        chosen.startTime = currentTime;
        chosen.responseTime = chosen.startTime - chosen.arrivalTime;
        appendSegment(segments, false, chosen.id, currentTime, currentTime + chosen.burstTime, false);
        currentTime += chosen.burstTime;
        chosen.remainingTime = 0;
        chosen.completionTime = currentTime;
        chosen.turnaroundTime = chosen.completionTime - chosen.arrivalTime;
        chosen.waitingTime = chosen.turnaroundTime - chosen.burstTime;

        remaining[chosen.id] = 0;
        done[chosenIdx] = true;
        completed.push_back(chosen.id);
        ++finished;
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
        doneStep.explanation = "All processes have finished execution under Non-Preemptive SJF.";
        result.steps.push_back(doneStep);
    }

    finalizeResult(result, id(), name(), isPreemptive(), config, processes, segments);

    std::ostringstream summary;
    summary << "SJF (Non-Preemptive) minimized waiting time for the ready queue by always picking the shortest burst, completing at t="
            << result.metrics.totalExecutionTime << ".";
    result.summary = summary.str();
    return result;
}

} // namespace scheduler
