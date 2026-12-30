#include "algorithms/Schedulers.hpp"

#include <algorithm>
#include <queue>
#include <sstream>

namespace scheduler {

SimulationResult RoundRobinScheduler::run(
    const std::vector<Process>& inputProcesses,
    const SimulationConfig& config,
    const std::map<int, std::string>& idToLabel) const {
    SimulationResult result;
    std::vector<Process> processes = inputProcesses;
    const std::size_t count = processes.size();
    const int quantum = config.timeQuantum;

    if (quantum <= 0) {
        result.success = false;
        result.error = "Time quantum must be greater than 0.";
        return result;
    }

    std::map<int, int> remaining;
    std::vector<std::size_t> arrivalOrder(count);
    for (std::size_t i = 0; i < count; ++i) {
        arrivalOrder[i] = i;
        processes[i].remainingTime = processes[i].burstTime;
        processes[i].startTime = -1;
        processes[i].completionTime = 0;
        processes[i].turnaroundTime = 0;
        processes[i].waitingTime = 0;
        processes[i].responseTime = 0;
        remaining[processes[i].id] = processes[i].burstTime;
    }

    // Sort indices by (arrivalTime, inputIndex) so arrivals enqueue deterministically.
    std::stable_sort(arrivalOrder.begin(), arrivalOrder.end(), [&](std::size_t a, std::size_t b) {
        return processes[a].arrivalTime < processes[b].arrivalTime;
    });

    std::queue<std::size_t> readyQueue;
    std::vector<int> readyOrderMirror; // mirrors readyQueue for step snapshots
    std::vector<int> completed;
    std::vector<GanttSegment> segments;

    std::size_t nextToArrive = 0;
    std::size_t finished = 0;
    int currentTime = count > 0 ? processes[arrivalOrder[0]].arrivalTime : 0;
    int stepIdx = 0;

    auto enqueueArrivals = [&](int upToTime) {
        while (nextToArrive < count && processes[arrivalOrder[nextToArrive]].arrivalTime <= upToTime) {
            const std::size_t idx = arrivalOrder[nextToArrive++];
            readyQueue.push(idx);
            readyOrderMirror.push_back(processes[idx].id);
        }
    };

    enqueueArrivals(currentTime);

    while (finished < count) {
        if (readyQueue.empty()) {
            const int nextArrivalTime = processes[arrivalOrder[nextToArrive]].arrivalTime;

            SimulationStep idleStep;
            idleStep.stepIndex = stepIdx++;
            idleStep.time = currentTime;
            idleStep.endTime = nextArrivalTime;
            idleStep.eventType = "IDLE";
            idleStep.cpuState = "IDLE";
            idleStep.hasRunningProcess = false;
            idleStep.remainingTimes = remaining;
            idleStep.completedProcesses = completed;
            std::ostringstream oss;
            oss << "From time " << currentTime << " to " << nextArrivalTime
                << ", the ready queue is empty. CPU stays idle until the next process arrives.";
            idleStep.explanation = oss.str();
            result.steps.push_back(idleStep);

            appendSegment(segments, true, 0, currentTime, nextArrivalTime, true);
            currentTime = nextArrivalTime;
            enqueueArrivals(currentTime);
            continue;
        }

        const std::size_t chosenIdx = readyQueue.front();
        readyQueue.pop();
        readyOrderMirror.erase(readyOrderMirror.begin());

        Process& chosen = processes[chosenIdx];
        if (chosen.startTime == -1) {
            chosen.startTime = currentTime;
            chosen.responseTime = chosen.startTime - chosen.arrivalTime;
        }

        const int runFor = std::min(quantum, chosen.remainingTime);
        const int sliceStart = currentTime;
        const int sliceEnd = currentTime + runFor;

        SimulationStep step;
        step.stepIndex = stepIdx++;
        step.time = sliceStart;
        step.endTime = sliceEnd;
        step.eventType = "TIME_SLICE";
        step.cpuState = "RUNNING";
        step.hasRunningProcess = true;
        step.runningProcessId = chosen.id;
        step.readyQueue = readyOrderMirror;
        step.remainingTimes = remaining;
        step.completedProcesses = completed;

        std::ostringstream oss;
        oss << "At time " << sliceStart << ", Round Robin (Q=" << quantum << ") dequeues "
            << resolveLabel(chosen.id, idToLabel) << " (remaining=" << chosen.remainingTime
            << ") and executes it for " << runFor << " unit(s) until t=" << sliceEnd << ".";
        if (chosen.remainingTime - runFor > 0) {
            oss << " " << (chosen.remainingTime - runFor)
                << " unit(s) remain, so it will return to the back of the ready queue after any new arrivals.";
        } else {
            oss << " It completes at t=" << sliceEnd << ".";
        }
        step.explanation = oss.str();
        result.steps.push_back(step);

        // Keep each Round Robin time slice as a separate Gantt segment (mergeAdjacent = false).
        appendSegment(segments, false, chosen.id, sliceStart, sliceEnd, false);

        chosen.remainingTime -= runFor;
        remaining[chosen.id] = chosen.remainingTime;
        currentTime = sliceEnd;

        // Standard OS Round Robin rule: enqueue newly arrived processes BEFORE re-queuing the current process.
        enqueueArrivals(currentTime);

        if (chosen.remainingTime > 0) {
            readyQueue.push(chosenIdx);
            readyOrderMirror.push_back(chosen.id);
        } else {
            chosen.completionTime = currentTime;
            chosen.turnaroundTime = chosen.completionTime - chosen.arrivalTime;
            chosen.waitingTime = chosen.turnaroundTime - chosen.burstTime;
            completed.push_back(chosen.id);
            ++finished;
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
        doneStep.explanation = "All processes have finished execution under Round Robin.";
        result.steps.push_back(doneStep);
    }

    finalizeResult(result, id(), name(), isPreemptive(), config, processes, segments);

    std::ostringstream summary;
    summary << "Round Robin (Q=" << quantum << ") executed " << processes.size()
            << " process(es) across " << result.executionOrder.size()
            << " time slice(s), completing at t=" << result.metrics.totalExecutionTime
            << " with " << result.metrics.contextSwitches << " context switch(es).";
    result.summary = summary.str();
    return result;
}

} // namespace scheduler
