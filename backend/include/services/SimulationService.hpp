#pragma once

#include "algorithms/IScheduler.hpp"
#include "models/AlgorithmInfo.hpp"
#include "models/Process.hpp"
#include "models/SimulationTypes.hpp"

#include <map>
#include <memory>
#include <string>
#include <vector>

namespace scheduler {

struct ComparisonResult {
    bool success = false;
    std::vector<SimulationResult> results;
    std::string error;
};

class SimulationService {
public:
    SimulationService();

    std::vector<AlgorithmInfo> listAlgorithms() const;

    SimulationResult simulate(
        const std::vector<Process>& processes,
        const SimulationConfig& config,
        const std::map<int, std::string>& idToLabel = {}) const;

    ComparisonResult compare(
        const std::vector<Process>& processes,
        const std::vector<std::string>& algorithms,
        const SimulationConfig& baseConfig,
        const std::map<int, std::string>& idToLabel = {}) const;

private:
    const IScheduler* findScheduler(const std::string& normalizedId) const;
    std::vector<std::unique_ptr<IScheduler>> schedulers_;
    std::vector<AlgorithmInfo> catalog_;
};

} // namespace scheduler
