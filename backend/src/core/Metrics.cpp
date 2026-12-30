#include "core/Metrics.hpp"

#include <algorithm>

ScheduleMetrics computeMetrics(const std::vector<Process>& processes) {
    ScheduleMetrics metrics;

    if (processes.empty()) {
        return metrics;
    }

    int minArrival = processes[0].arrivalTime;
    int maxCompletion = processes[0].completionTime;
    long long sumTurnaround = 0;
    long long sumWaiting = 0;
    long long sumResponse = 0;
    long long busy = 0;

    for (std::size_t i = 0; i < processes.size(); ++i) {
        const Process& process = processes[i];
        minArrival = std::min(minArrival, process.arrivalTime);
        maxCompletion = std::max(maxCompletion, process.completionTime);
        sumTurnaround += process.turnaroundTime;
        sumWaiting += process.waitingTime;
        sumResponse += process.responseTime;
        busy += process.burstTime;
    }

    // Burst time is required to be at least 1, so the span is at least 1
    // whenever every process has been scheduled.
    const int span = maxCompletion - minArrival;
    const double count = static_cast<double>(processes.size());

    metrics.totalBusyTime = static_cast<int>(busy);
    metrics.makespan = span;
    metrics.idleTime = span - metrics.totalBusyTime;
    metrics.averageTurnaroundTime = static_cast<double>(sumTurnaround) / count;
    metrics.averageWaitingTime = static_cast<double>(sumWaiting) / count;
    metrics.averageResponseTime = static_cast<double>(sumResponse) / count;

    if (span > 0) {
        metrics.cpuUtilization =
            (static_cast<double>(metrics.totalBusyTime) * 100.0) /
            static_cast<double>(span);
        metrics.throughput = count / static_cast<double>(span);
    }

    return metrics;
}
