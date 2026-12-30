#include "utils/JsonSerializer.hpp"

#include <cctype>
#include <cmath>
#include <set>

namespace scheduler {

namespace {

double roundTwo(double value) {
    return std::round(value * 100.0) / 100.0;
}

bool parseStrictInt(const nlohmann::json& j, int& out) {
    if (j.is_number_integer() || j.is_number_unsigned()) {
        long long v = j.get<long long>();
        if (v < -1000000000LL || v > 1000000000LL) {
            return false;
        }
        out = static_cast<int>(v);
        return true;
    }
    return false;
}

// Converts "P1" -> 1, "p12" -> 12, "3" -> 3. Falls back to sequential numeric ID for custom labels.
bool extractId(const nlohmann::json& j, int& numericId, std::string& label, int& nextFallbackId) {
    if (j.is_number_integer() || j.is_number_unsigned()) {
        int val = 0;
        if (!parseStrictInt(j, val) || val <= 0) {
            return false;
        }
        numericId = val;
        label = "P" + std::to_string(val);
        return true;
    }

    if (j.is_string()) {
        std::string s = j.get<std::string>();
        // Trim whitespace.
        while (!s.empty() && std::isspace(static_cast<unsigned char>(s.front()))) s.erase(s.begin());
        while (!s.empty() && std::isspace(static_cast<unsigned char>(s.back()))) s.pop_back();
        if (s.empty()) {
            return false;
        }
        label = s;

        std::string digits = s;
        if ((digits[0] == 'P' || digits[0] == 'p') && digits.size() > 1) {
            digits = digits.substr(1);
        }
        bool allDigits = !digits.empty();
        for (std::size_t i = 0; i < digits.size(); ++i) {
            if (!std::isdigit(static_cast<unsigned char>(digits[i]))) {
                allDigits = false;
                break;
            }
        }
        if (allDigits) {
            try {
                int parsed = std::stoi(digits);
                if (parsed > 0) {
                    numericId = parsed;
                    return true;
                }
            } catch (...) {
                return false;
            }
        }

        numericId = nextFallbackId++;
        return true;
    }

    return false;
}

} // namespace

ParsedProcesses parseProcessesJson(const nlohmann::json& arr) {
    ParsedProcesses parsed;
    if (!arr.is_array()) {
        parsed.error = "'processes' must be a JSON array.";
        return parsed;
    }
    if (arr.empty()) {
        parsed.error = "At least one process is required.";
        return parsed;
    }
    if (arr.size() > 100) {
        parsed.error = "Maximum supported process count is 100.";
        return parsed;
    }

    std::set<std::string> seenLabels;
    std::set<int> seenNumericIds;
    int nextFallbackId = 10001;

    for (std::size_t i = 0; i < arr.size(); ++i) {
        const nlohmann::json& item = arr[i];
        if (!item.is_object()) {
            parsed.error = "Each process must be a JSON object.";
            return parsed;
        }

        if (!item.contains("id")) {
            parsed.error = "Process at index " + std::to_string(i) + " is missing 'id'.";
            return parsed;
        }

        Process p;
        std::string label;
        if (!extractId(item["id"], p.id, label, nextFallbackId)) {
            parsed.error = "Process at index " + std::to_string(i) + " has an invalid 'id'.";
            return parsed;
        }

        if (seenLabels.count(label) > 0) {
            parsed.error = "Duplicate process ID: '" + label + "'.";
            return parsed;
        }
        // Prevent collision between e.g. "P1" and "1" mapping to numericId 1.
        while (seenNumericIds.count(p.id) > 0) {
            p.id = nextFallbackId++;
        }
        seenLabels.insert(label);
        seenNumericIds.insert(p.id);
        parsed.idToLabel[p.id] = label;

        if (!item.contains("arrivalTime") || !parseStrictInt(item["arrivalTime"], p.arrivalTime)) {
            parsed.error = "Process '" + label + "' must have an integer 'arrivalTime'.";
            return parsed;
        }
        if (p.arrivalTime < 0) {
            parsed.error = "Arrival time cannot be negative for process '" + label + "'.";
            return parsed;
        }

        if (!item.contains("burstTime") || !parseStrictInt(item["burstTime"], p.burstTime)) {
            parsed.error = "Process '" + label + "' must have an integer 'burstTime'.";
            return parsed;
        }
        if (p.burstTime <= 0) {
            parsed.error = "Burst time must be greater than 0 for process '" + label + "'.";
            return parsed;
        }

        if (item.contains("priority")) {
            if (!parseStrictInt(item["priority"], p.priority)) {
                parsed.error = "Process '" + label + "' must have an integer 'priority'.";
                return parsed;
            }
        } else {
            p.priority = 1;
        }

        p.remainingTime = p.burstTime;
        parsed.processes.push_back(p);
    }

    parsed.ok = true;
    return parsed;
}

nlohmann::json algorithmInfoToJson(const AlgorithmInfo& info) {
    return {
        {"id", info.id},
        {"name", info.name},
        {"shortName", info.shortName},
        {"preemptive", info.preemptive},
        {"usesPriority", info.usesPriority},
        {"usesTimeQuantum", info.usesTimeQuantum},
        {"description", info.description},
        {"bestFor", info.bestFor},
        {"tradeOff", info.tradeOff},
        {"timeComplexity", info.timeComplexity}
    };
}

nlohmann::json simulationResultToJson(
    const SimulationResult& result,
    const std::map<int, std::string>& idToLabel) {
    if (!result.success) {
        return {
            {"success", false},
            {"error", result.error}
        };
    }

    nlohmann::json segmentsJson = nlohmann::json::array();
    for (std::size_t i = 0; i < result.segments.size(); ++i) {
        const GanttSegment& seg = result.segments[i];
        segmentsJson.push_back({
            {"processId", seg.idle ? "IDLE" : resolveLabel(seg.processId, idToLabel)},
            {"numericId", seg.processId},
            {"startTime", seg.startTime},
            {"endTime", seg.endTime},
            {"duration", seg.endTime - seg.startTime},
            {"isIdle", seg.idle}
        });
    }

    nlohmann::json executionOrderJson = nlohmann::json::array();
    for (std::size_t i = 0; i < result.executionOrder.size(); ++i) {
        executionOrderJson.push_back(resolveLabel(result.executionOrder[i], idToLabel));
    }

    nlohmann::json processResultsJson = nlohmann::json::array();
    for (std::size_t i = 0; i < result.processes.size(); ++i) {
        const Process& p = result.processes[i];
        processResultsJson.push_back({
            {"id", resolveLabel(p.id, idToLabel)},
            {"numericId", p.id},
            {"arrivalTime", p.arrivalTime},
            {"burstTime", p.burstTime},
            {"priority", p.priority},
            {"startTime", p.startTime},
            {"completionTime", p.completionTime},
            {"turnaroundTime", p.turnaroundTime},
            {"waitingTime", p.waitingTime},
            {"responseTime", p.responseTime}
        });
    }

    nlohmann::json stepsJson = nlohmann::json::array();
    for (std::size_t i = 0; i < result.steps.size(); ++i) {
        const SimulationStep& s = result.steps[i];
        nlohmann::json rq = nlohmann::json::array();
        for (std::size_t r = 0; r < s.readyQueue.size(); ++r) {
            rq.push_back(resolveLabel(s.readyQueue[r], idToLabel));
        }

        nlohmann::json comp = nlohmann::json::array();
        for (std::size_t c = 0; c < s.completedProcesses.size(); ++c) {
            comp.push_back(resolveLabel(s.completedProcesses[c], idToLabel));
        }

        nlohmann::json rem = nlohmann::json::object();
        for (std::map<int, int>::const_iterator it = s.remainingTimes.begin(); it != s.remainingTimes.end(); ++it) {
            rem[resolveLabel(it->first, idToLabel)] = it->second;
        }

        stepsJson.push_back({
            {"stepIndex", s.stepIndex},
            {"time", s.time},
            {"endTime", s.endTime},
            {"eventType", s.eventType},
            {"cpuState", s.cpuState},
            {"runningProcessId", s.hasRunningProcess ? nlohmann::json(resolveLabel(s.runningProcessId, idToLabel)) : nlohmann::json(nullptr)},
            {"readyQueue", rq},
            {"remainingTimes", rem},
            {"completedProcesses", comp},
            {"explanation", s.explanation}
        });
    }

    return {
        {"success", true},
        {"algorithm", result.algorithm},
        {"algorithmName", result.algorithmName},
        {"preemptive", result.preemptive},
        {"timeQuantum", result.timeQuantum},
        {"lowerNumberIsHigherPriority", result.lowerNumberIsHigherPriority},
        {"executionOrder", executionOrderJson},
        {"segments", segmentsJson},
        {"processResults", processResultsJson},
        {"steps", stepsJson},
        {"metrics", {
            {"averageWaitingTime", roundTwo(result.metrics.base.averageWaitingTime)},
            {"averageTurnaroundTime", roundTwo(result.metrics.base.averageTurnaroundTime)},
            {"averageResponseTime", roundTwo(result.metrics.base.averageResponseTime)},
            {"cpuUtilization", roundTwo(result.metrics.base.cpuUtilization)},
            {"throughput", roundTwo(result.metrics.base.throughput)},
            {"totalBusyTime", result.metrics.base.totalBusyTime},
            {"makespan", result.metrics.base.makespan},
            {"idleTime", result.metrics.base.idleTime},
            {"firstArrivalTime", result.metrics.firstArrivalTime},
            {"totalExecutionTime", result.metrics.totalExecutionTime},
            {"contextSwitches", result.metrics.contextSwitches}
        }},
        {"summary", result.summary}
    };
}

nlohmann::json comparisonResultToJson(
    const ComparisonResult& comparison,
    const std::map<int, std::string>& idToLabel) {
    if (!comparison.success) {
        return {
            {"success", false},
            {"error", comparison.error}
        };
    }

    nlohmann::json resultsArr = nlohmann::json::array();
    for (std::size_t i = 0; i < comparison.results.size(); ++i) {
        resultsArr.push_back(simulationResultToJson(comparison.results[i], idToLabel));
    }

    return {
        {"success", true},
        {"results", resultsArr}
    };
}

} // namespace scheduler
