#include "services/SimulationService.hpp"
#include "algorithms/Schedulers.hpp"
#include "utils/Validator.hpp"

#include <set>

namespace scheduler {

SimulationService::SimulationService() {
    schedulers_.push_back(std::make_unique<FcfsScheduler>());
    schedulers_.push_back(std::make_unique<SjfScheduler>());
    schedulers_.push_back(std::make_unique<SrtfScheduler>());
    schedulers_.push_back(std::make_unique<PriorityNpScheduler>());
    schedulers_.push_back(std::make_unique<PriorityPScheduler>());
    schedulers_.push_back(std::make_unique<RoundRobinScheduler>());

    catalog_ = {
        {
            "FCFS",
            "First Come First Serve",
            "FCFS",
            false,
            false,
            false,
            "Executes processes strictly in the order they arrive in the ready queue. Simple and starvation-free, but short jobs can wait behind long jobs (the convoy effect).",
            "Batch workloads with similar burst times and minimal scheduling overhead.",
            "Can produce high average waiting time when a long process arrives first.",
            "O(n log n)"
        },
        {
            "SJF",
            "Shortest Job First (Non-Preemptive)",
            "SJF",
            false,
            false,
            false,
            "Selects the ready process with the smallest total CPU burst time and runs it to completion. Minimizes average waiting time among non-preemptive algorithms.",
            "Workloads where burst times are known or accurately estimated in advance.",
            "Long processes may starve if short processes continuously arrive.",
            "O(n^2)"
        },
        {
            "SRTF",
            "Shortest Remaining Time First (Preemptive)",
            "SRTF",
            true,
            false,
            false,
            "Preemptive version of SJF. Whenever a new process arrives with a shorter remaining burst time than the currently running process, the CPU switches immediately.",
            "Achieving optimal average waiting time across all scheduling algorithms.",
            "Higher context-switch overhead and risk of starving long processes.",
            "O(n^2)"
        },
        {
            "PRIORITY_NP",
            "Priority Scheduling (Non-Preemptive)",
            "Priority (NP)",
            false,
            true,
            false,
            "Dispatches the ready process with the highest priority and lets it run to completion. Supports both lower-number-highest and higher-number-highest conventions.",
            "Systems with clearly ranked jobs where running tasks should finish uninterrupted.",
            "Low-priority processes can starve without aging.",
            "O(n^2)"
        },
        {
            "PRIORITY_P",
            "Priority Scheduling (Preemptive)",
            "Priority (P)",
            true,
            true,
            false,
            "Immediately preempts the running process when a higher-priority process arrives, guaranteeing urgent tasks get the CPU quickly.",
            "Real-time or mission-critical workloads with strict task urgency.",
            "More context switches and possible starvation of low-priority jobs.",
            "O(n^2)"
        },
        {
            "RR",
            "Round Robin",
            "Round Robin",
            true,
            false,
            true,
            "Assigns each ready process a fixed CPU time quantum in circular FIFO order. Unfinished processes return to the back of the queue after newly arrived jobs.",
            "Interactive time-sharing systems needing fair CPU allocation and good response time.",
            "Very small quanta increase context-switch overhead; very large quanta behave like FCFS.",
            "O(n + totalSlices)"
        }
    };
}

std::vector<AlgorithmInfo> SimulationService::listAlgorithms() const {
    return catalog_;
}

const IScheduler* SimulationService::findScheduler(const std::string& normalizedId) const {
    for (std::size_t i = 0; i < schedulers_.size(); ++i) {
        if (schedulers_[i]->id() == normalizedId) {
            return schedulers_[i].get();
        }
    }
    return nullptr;
}

SimulationResult SimulationService::simulate(
    const std::vector<Process>& processes,
    const SimulationConfig& config,
    const std::map<int, std::string>& idToLabel) const {
    SimulationResult invalid;
    ValidationResult procCheck = validateProcesses(processes);
    if (!procCheck.valid) {
        invalid.error = procCheck.error;
        return invalid;
    }

    ValidationResult cfgCheck = validateConfig(config);
    if (!cfgCheck.valid) {
        invalid.error = cfgCheck.error;
        return invalid;
    }

    const std::string normId = normalizeAlgorithmId(config.algorithm);
    const IScheduler* sched = findScheduler(normId);
    if (sched == nullptr) {
        invalid.error = "Scheduler not found for algorithm '" + config.algorithm + "'.";
        return invalid;
    }

    SimulationConfig normalizedConfig = config;
    normalizedConfig.algorithm = normId;
    return sched->run(processes, normalizedConfig, idToLabel);
}

ComparisonResult SimulationService::compare(
    const std::vector<Process>& processes,
    const std::vector<std::string>& algorithms,
    const SimulationConfig& baseConfig,
    const std::map<int, std::string>& idToLabel) const {
    ComparisonResult out;

    ValidationResult procCheck = validateProcesses(processes);
    if (!procCheck.valid) {
        out.error = procCheck.error;
        return out;
    }

    std::vector<std::string> requested = algorithms;
    if (requested.empty()) {
        requested = {"FCFS", "SJF", "SRTF", "PRIORITY_NP", "PRIORITY_P", "RR"};
    }

    std::set<std::string> seen;
    for (std::size_t i = 0; i < requested.size(); ++i) {
        const std::string normId = normalizeAlgorithmId(requested[i]);
        if (seen.count(normId) > 0) {
            continue;
        }
        seen.insert(normId);

        SimulationConfig cfg = baseConfig;
        cfg.algorithm = normId;
        SimulationResult sim = simulate(processes, cfg, idToLabel);
        if (!sim.success) {
            out.error = sim.error;
            out.results.clear();
            return out;
        }
        out.results.push_back(sim);
    }

    out.success = true;
    return out;
}

} // namespace scheduler
