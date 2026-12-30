#include "utils/Validator.hpp"

#include <algorithm>
#include <cctype>
#include <set>

namespace scheduler {

namespace {
const std::size_t kMaxProcesses = 100;
const int kMaxTimeQuantum = 10000;
} // namespace

std::string normalizeAlgorithmId(const std::string& algorithm) {
    std::string out;
    out.reserve(algorithm.size());
    for (std::size_t i = 0; i < algorithm.size(); ++i) {
        unsigned char ch = static_cast<unsigned char>(algorithm[i]);
        if (ch == ' ' || ch == '-') {
            out.push_back('_');
        } else {
            out.push_back(static_cast<char>(std::toupper(ch)));
        }
    }

    if (out == "FIRST_COME_FIRST_SERVE") return "FCFS";
    if (out == "SHORTEST_JOB_FIRST") return "SJF";
    if (out == "SHORTEST_REMAINING_TIME_FIRST") return "SRTF";
    if (out == "PRIORITY_NON_PREEMPTIVE" || out == "PRIORITY") return "PRIORITY_NP";
    if (out == "PRIORITY_PREEMPTIVE") return "PRIORITY_P";
    if (out == "ROUND_ROBIN") return "RR";
    return out;
}

ValidationResult validateAlgorithm(const std::string& algorithm) {
    const std::string id = normalizeAlgorithmId(algorithm);
    if (id == "FCFS" || id == "SJF" || id == "SRTF" ||
        id == "PRIORITY_NP" || id == "PRIORITY_P" || id == "RR") {
        return {true, ""};
    }
    return {false, "Unsupported algorithm '" + algorithm + "'. Valid options: FCFS, SJF, SRTF, PRIORITY_NP, PRIORITY_P, RR."};
}

ValidationResult validateProcesses(const std::vector<Process>& processes) {
    if (processes.empty()) {
        return {false, "At least one process is required."};
    }
    if (processes.size() > kMaxProcesses) {
        return {false, "Maximum supported process count is 100."};
    }

    std::set<int> seenIds;
    for (std::size_t i = 0; i < processes.size(); ++i) {
        const Process& p = processes[i];
        if (p.id <= 0) {
            return {false, "Process ID must be a positive integer."};
        }
        if (seenIds.count(p.id) > 0) {
            return {false, "Duplicate process ID detected: " + std::to_string(p.id) + "."};
        }
        seenIds.insert(p.id);

        if (p.arrivalTime < 0) {
            return {false, "Arrival time cannot be negative for process P" + std::to_string(p.id) + "."};
        }
        if (p.burstTime <= 0) {
            return {false, "Burst time must be greater than 0 for process P" + std::to_string(p.id) + "."};
        }
    }

    return {true, ""};
}

ValidationResult validateConfig(const SimulationConfig& config) {
    ValidationResult algCheck = validateAlgorithm(config.algorithm);
    if (!algCheck.valid) {
        return algCheck;
    }
    const std::string id = normalizeAlgorithmId(config.algorithm);
    if (id == "RR") {
        if (config.timeQuantum <= 0) {
            return {false, "Time quantum must be greater than 0 for Round Robin."};
        }
        if (config.timeQuantum > kMaxTimeQuantum) {
            return {false, "Time quantum cannot exceed 10000."};
        }
    }
    return {true, ""};
}

} // namespace scheduler
