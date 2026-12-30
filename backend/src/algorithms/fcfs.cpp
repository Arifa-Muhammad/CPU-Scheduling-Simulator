#include "algorithms/fcfs.hpp"

#include <algorithm>

std::vector<std::size_t> runFcfs(std::vector<Process>& processes) {
    const std::size_t count = processes.size();
    std::vector<std::size_t> order(count);

    for (std::size_t i = 0; i < count; ++i) {
        order[i] = i;
        processes[i].remainingTime = processes[i].burstTime;
        processes[i].startTime = -1;
        processes[i].completionTime = 0;
        processes[i].turnaroundTime = 0;
        processes[i].waitingTime = 0;
        processes[i].responseTime = 0;
    }

    // Stable sort: equal arrival times keep the order the user entered.
    std::stable_sort(
        order.begin(),
        order.end(),
        [&processes](std::size_t left, std::size_t right) {
            return processes[left].arrivalTime < processes[right].arrivalTime;
        });

    int currentTime = 0;

    for (std::size_t step = 0; step < count; ++step) {
        Process& process = processes[order[step]];

        // Nothing is ready yet. The CPU stays idle until this arrival.
        if (currentTime < process.arrivalTime) {
            currentTime = process.arrivalTime;
        }

        process.startTime = currentTime;
        process.responseTime = process.startTime - process.arrivalTime;

        currentTime += process.burstTime;
        process.remainingTime = 0;
        process.completionTime = currentTime;
        process.turnaroundTime = process.completionTime - process.arrivalTime;
        process.waitingTime = process.turnaroundTime - process.burstTime;
    }

    return order;
}
