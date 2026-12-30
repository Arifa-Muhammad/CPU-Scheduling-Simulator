#pragma once

#include <string>

namespace scheduler {

struct AlgorithmInfo {
    std::string id;
    std::string name;
    std::string shortName;
    bool preemptive = false;
    bool usesPriority = false;
    bool usesTimeQuantum = false;
    std::string description;
    std::string bestFor;
    std::string tradeOff;
    std::string timeComplexity;
};

} // namespace scheduler
