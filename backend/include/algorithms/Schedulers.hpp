#pragma once

#include "algorithms/IScheduler.hpp"

namespace scheduler {

class FcfsScheduler : public IScheduler {
public:
    std::string id() const override { return "FCFS"; }
    std::string name() const override { return "First Come First Serve"; }
    bool isPreemptive() const override { return false; }

    SimulationResult run(
        const std::vector<Process>& inputProcesses,
        const SimulationConfig& config,
        const std::map<int, std::string>& idToLabel) const override;
};

class SjfScheduler : public IScheduler {
public:
    std::string id() const override { return "SJF"; }
    std::string name() const override { return "Shortest Job First (Non-Preemptive)"; }
    bool isPreemptive() const override { return false; }

    SimulationResult run(
        const std::vector<Process>& inputProcesses,
        const SimulationConfig& config,
        const std::map<int, std::string>& idToLabel) const override;
};

class SrtfScheduler : public IScheduler {
public:
    std::string id() const override { return "SRTF"; }
    std::string name() const override { return "Shortest Remaining Time First (Preemptive)"; }
    bool isPreemptive() const override { return true; }

    SimulationResult run(
        const std::vector<Process>& inputProcesses,
        const SimulationConfig& config,
        const std::map<int, std::string>& idToLabel) const override;
};

class PriorityNpScheduler : public IScheduler {
public:
    std::string id() const override { return "PRIORITY_NP"; }
    std::string name() const override { return "Priority Scheduling (Non-Preemptive)"; }
    bool isPreemptive() const override { return false; }

    SimulationResult run(
        const std::vector<Process>& inputProcesses,
        const SimulationConfig& config,
        const std::map<int, std::string>& idToLabel) const override;
};

class PriorityPScheduler : public IScheduler {
public:
    std::string id() const override { return "PRIORITY_P"; }
    std::string name() const override { return "Priority Scheduling (Preemptive)"; }
    bool isPreemptive() const override { return true; }

    SimulationResult run(
        const std::vector<Process>& inputProcesses,
        const SimulationConfig& config,
        const std::map<int, std::string>& idToLabel) const override;
};

class RoundRobinScheduler : public IScheduler {
public:
    std::string id() const override { return "RR"; }
    std::string name() const override { return "Round Robin"; }
    bool isPreemptive() const override { return true; }

    SimulationResult run(
        const std::vector<Process>& inputProcesses,
        const SimulationConfig& config,
        const std::map<int, std::string>& idToLabel) const override;
};

} // namespace scheduler
