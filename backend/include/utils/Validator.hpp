#pragma once

#include "models/Process.hpp"
#include "models/SimulationTypes.hpp"

#include <string>
#include <vector>

namespace scheduler {

struct ValidationResult {
    bool valid = true;
    std::string error;
};

ValidationResult validateProcesses(const std::vector<Process>& processes);
ValidationResult validateAlgorithm(const std::string& algorithm);
ValidationResult validateConfig(const SimulationConfig& config);
std::string normalizeAlgorithmId(const std::string& algorithm);

} // namespace scheduler
