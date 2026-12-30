#pragma once

#include "models/AlgorithmInfo.hpp"
#include "models/Process.hpp"
#include "models/SimulationTypes.hpp"
#include "services/SimulationService.hpp"

#include <map>
#include <nlohmann/json.hpp>
#include <string>
#include <vector>

namespace scheduler {

struct ParsedProcesses {
    bool ok = false;
    std::string error;
    std::vector<Process> processes;
    std::map<int, std::string> idToLabel;
};

// Parses a JSON array of processes. Accepts either integer IDs (1) or string IDs ("P1").
ParsedProcesses parseProcessesJson(const nlohmann::json& arr);

nlohmann::json algorithmInfoToJson(const AlgorithmInfo& info);
nlohmann::json simulationResultToJson(
    const SimulationResult& result,
    const std::map<int, std::string>& idToLabel);
nlohmann::json comparisonResultToJson(
    const ComparisonResult& comparison,
    const std::map<int, std::string>& idToLabel);

} // namespace scheduler
