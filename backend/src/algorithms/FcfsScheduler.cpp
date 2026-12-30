#include "algorithms/Schedulers.hpp"
#include "algorithms/fcfs.hpp"
#include "core/Timeline.hpp"

#include <sstream>

namespace scheduler {

SimulationResult FcfsScheduler::run(
    const std::vector<Process>& inputProcesses,
    const SimulationConfig& config,
    const std::map<int, std::string>& idToLabel) const {
    SimulationResult result;
    std::vector<Process> processes = inputProcesses;

    // Reuse existing verified FCFS implementation and FCFS Gantt builder verbatim.
    const std::vector<std::size_t> order = runFcfs(processes);
    const std::vector<GanttSegment> segments = buildFcfsGantt(processes, order);

    // Build step-by-step educational trace directly from the executed order and segments.
    std::map<int, int> remaining;
    for (std::size_t i = 0; i < processes.size(); ++i) {
        remaining[processes[i].id] = processes[i].burstTime;
    }
    std::vector<int> completed;
    int stepIdx = 0;

    for (std::size_t s = 0; s < segments.size(); ++s) {
        const GanttSegment& seg = segments[s];
        SimulationStep step;
        step.stepIndex = stepIdx++;
        step.time = seg.startTime;
        step.endTime = seg.endTime;
        step.remainingTimes = remaining;
        step.completedProcesses = completed;

        if (seg.idle) {
            step.eventType = "IDLE";
            step.cpuState = "IDLE";
            step.hasRunningProcess = false;
            step.runningProcessId = 0;
            std::ostringstream oss;
            oss << "From time " << seg.startTime << " to " << seg.endTime
                << ", no process has arrived yet, so the CPU remains idle.";
            step.explanation = oss.str();
        } else {
            step.eventType = "DISPATCH";
            step.cpuState = "RUNNING";
            step.hasRunningProcess = true;
            step.runningProcessId = seg.processId;

            // Ready queue contains other uncompleted processes that arrived by seg.startTime.
            for (std::size_t o = 0; o < order.size(); ++o) {
                const Process& p = processes[order[o]];
                if (p.id != seg.processId && remaining[p.id] > 0 && p.arrivalTime <= seg.startTime) {
                    step.readyQueue.push_back(p.id);
                }
            }

            std::string label = resolveLabel(seg.processId, idToLabel);
            int arrival = 0;
            int burst = seg.endTime - seg.startTime;
            for (std::size_t i = 0; i < processes.size(); ++i) {
                if (processes[i].id == seg.processId) {
                    arrival = processes[i].arrivalTime;
                    burst = processes[i].burstTime;
                    break;
                }
            }

            std::ostringstream oss;
            oss << "At time " << seg.startTime << ", FCFS selects " << label
                << " (arrived at t=" << arrival << ", burst=" << burst << ") "
                << "because it is the earliest arriving uncompleted process. "
                << "It runs non-preemptively until t=" << seg.endTime << ".";
            step.explanation = oss.str();

            remaining[seg.processId] = 0;
            completed.push_back(seg.processId);
        }

        result.steps.push_back(step);
    }

    // Add final completion state step for clean UI stepping.
    if (!segments.empty()) {
        SimulationStep done;
        done.stepIndex = stepIdx;
        done.time = segments.back().endTime;
        done.endTime = segments.back().endTime;
        done.eventType = "COMPLETE";
        done.cpuState = "IDLE";
        done.hasRunningProcess = false;
        done.remainingTimes = remaining;
        done.completedProcesses = completed;
        done.explanation = "All processes have finished execution under FCFS.";
        result.steps.push_back(done);
    }

    finalizeResult(result, id(), name(), isPreemptive(), config, processes, segments);

    std::ostringstream summary;
    summary << "FCFS executed " << processes.size()
            << " process(es) strictly in arrival order (non-preemptive), finishing at t="
            << result.metrics.totalExecutionTime
            << " with average waiting time " << result.metrics.base.averageWaitingTime << ".";
    result.summary = summary.str();
    return result;
}

} // namespace scheduler
