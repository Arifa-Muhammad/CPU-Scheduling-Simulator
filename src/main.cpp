#include "algorithms/fcfs.hpp"
#include "core/Metrics.hpp"
#include "core/Timeline.hpp"
#include "models/Process.hpp"
#include "models/Schedule.hpp"

#include <cstddef>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

namespace {

const int kMaxProcesses = 100;

// Reads one integer from a full line. Returns false on end of input.
// Repeats until the line contains only a whole number.
bool promptInt(const std::string& prompt, int& value) {
    while (true) {
        std::cout << prompt;

        std::string line;
        if (!std::getline(std::cin, line)) {
            return false;
        }

        std::stringstream stream(line);
        stream >> std::ws;

        int parsed = 0;
        char extra = '\0';
        if ((stream >> parsed) && !(stream >> extra)) {
            value = parsed;
            return true;
        }

        std::cout << "Please enter a whole number.\n";
    }
}

bool idAlreadyUsed(const std::vector<Process>& processes, int id) {
    for (std::size_t i = 0; i < processes.size(); ++i) {
        if (processes[i].id == id) {
            return true;
        }
    }
    return false;
}

void writeAt(std::string& line, int column, const std::string& text) {
    if (column < 0) {
        return;
    }

    const std::size_t needed = static_cast<std::size_t>(column) + text.size();
    if (line.size() < needed) {
        line.resize(needed, ' ');
    }

    for (std::size_t i = 0; i < text.size(); ++i) {
        line[static_cast<std::size_t>(column) + i] = text[i];
    }
}

void printGantt(const std::vector<GanttSegment>& segments) {
    std::cout << "\nGANTT CHART\n";

    if (segments.empty()) {
        std::cout << "(no segments)\n";
        return;
    }

    std::string chart;
    std::vector<int> boundaries;
    boundaries.push_back(0);

    for (std::size_t i = 0; i < segments.size(); ++i) {
        const GanttSegment& segment = segments[i];
        const std::string label = segment.idle
            ? std::string("Idle")
            : "P" + std::to_string(segment.processId);
        const std::string startText = std::to_string(segment.startTime);

        int interior = static_cast<int>(label.size()) + 2;
        const int minInterior = static_cast<int>(startText.size()) + 1;
        if (interior < minInterior) {
            interior = minInterior;
        }

        const int pad = interior - static_cast<int>(label.size());
        const int leftPad = pad / 2;
        const int rightPad = pad - leftPad;

        chart += "|";
        chart.append(static_cast<std::size_t>(leftPad), ' ');
        chart += label;
        chart.append(static_cast<std::size_t>(rightPad), ' ');
        boundaries.push_back(static_cast<int>(chart.size()));
    }

    chart += "|";
    std::cout << chart << "\n";

    std::string times;
    for (std::size_t i = 0; i < segments.size(); ++i) {
        writeAt(times, boundaries[i], std::to_string(segments[i].startTime));
    }
    writeAt(times, boundaries.back(), std::to_string(segments.back().endTime));
    std::cout << times << "\n";
}

void printResults(const std::vector<Process>& processes,
                  const std::vector<std::size_t>& order,
                  const std::vector<GanttSegment>& gantt,
                  const ScheduleMetrics& metrics) {
    std::cout << "\nEXECUTION ORDER\n";
    for (std::size_t i = 0; i < order.size(); ++i) {
        if (i > 0) {
            std::cout << " -> ";
        }
        std::cout << "P" << processes[order[i]].id;
    }
    std::cout << "\n";

    printGantt(gantt);

    std::cout << "\nFCFS SCHEDULING RESULTS\n";
    std::cout << "PID\tAT\tBT\tPriority\tStart\tCT\tTAT\tWT\tRT\n";

    for (std::size_t i = 0; i < processes.size(); ++i) {
        const Process& process = processes[i];
        std::cout << "P" << process.id << "\t"
                  << process.arrivalTime << "\t"
                  << process.burstTime << "\t"
                  << process.priority << "\t\t"
                  << process.startTime << "\t"
                  << process.completionTime << "\t"
                  << process.turnaroundTime << "\t"
                  << process.waitingTime << "\t"
                  << process.responseTime << "\n";
    }

    std::cout.setf(std::ios::fixed);
    std::cout.precision(2);

    std::cout << "\nAverage Turnaround Time : " << metrics.averageTurnaroundTime << "\n";
    std::cout << "Average Waiting Time    : " << metrics.averageWaitingTime << "\n";
    std::cout << "Average Response Time   : " << metrics.averageResponseTime << "\n";
    std::cout << "CPU Utilization         : " << metrics.cpuUtilization << "%\n";
    std::cout << "Throughput              : " << metrics.throughput
              << " processes per unit time\n";
    std::cout << "Busy time               : " << metrics.totalBusyTime << "\n";
    std::cout << "Makespan                : " << metrics.makespan << "\n";
    std::cout << "Idle time               : " << metrics.idleTime << "\n";
}

} // namespace

int main() {
    std::cout << "CPU SCHEDULING SIMULATOR\n";
    std::cout << "Algorithm: First Come First Serve (FCFS)\n\n";

    int count = 0;
    if (!promptInt("Enter number of processes: ", count)) {
        return 1;
    }

    if (count <= 0 || count > kMaxProcesses) {
        std::cout << "Number of processes must be from 1 to " << kMaxProcesses << ".\n";
        return 1;
    }

    std::vector<Process> processes;
    processes.reserve(static_cast<std::size_t>(count));

    for (int index = 0; index < count; ++index) {
        std::cout << "\nProcess " << (index + 1) << " of " << count << "\n";

        Process process;

        while (true) {
            if (!promptInt("Process ID: ", process.id)) {
                return 1;
            }
            if (process.id <= 0) {
                std::cout << "Process ID must be a positive whole number.\n";
                continue;
            }
            if (idAlreadyUsed(processes, process.id)) {
                std::cout << "Process ID " << process.id << " is already used.\n";
                continue;
            }
            break;
        }

        while (true) {
            if (!promptInt("Arrival Time: ", process.arrivalTime)) {
                return 1;
            }
            if (process.arrivalTime < 0) {
                std::cout << "Arrival time cannot be negative.\n";
                continue;
            }
            break;
        }

        while (true) {
            if (!promptInt("Burst Time: ", process.burstTime)) {
                return 1;
            }
            if (process.burstTime <= 0) {
                std::cout << "Burst time must be greater than 0.\n";
                continue;
            }
            break;
        }

        while (true) {
            if (!promptInt("Priority: ", process.priority)) {
                return 1;
            }
            if (process.priority <= 0) {
                std::cout << "Priority must be a positive whole number (1 is highest).\n";
                continue;
            }
            break;
        }

        process.remainingTime = process.burstTime;
        processes.push_back(process);
    }

    std::cout << "\nPROCESS TABLE\n";
    std::cout << "PID\tAT\tBT\tPriority\n";
    for (std::size_t i = 0; i < processes.size(); ++i) {
        const Process& process = processes[i];
        std::cout << "P" << process.id << "\t"
                  << process.arrivalTime << "\t"
                  << process.burstTime << "\t"
                  << process.priority << "\n";
    }

    const std::vector<std::size_t> order = runFcfs(processes);
    const std::vector<GanttSegment> gantt = buildFcfsGantt(processes, order);
    const ScheduleMetrics metrics = computeMetrics(processes);
    printResults(processes, order, gantt, metrics);
    return 0;
}
