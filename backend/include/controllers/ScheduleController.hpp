#pragma once

#include "services/SimulationService.hpp"

#include <httplib.h>

namespace scheduler {

class ScheduleController {
public:
    explicit ScheduleController(const SimulationService& service);

    void registerRoutes(httplib::Server& server) const;

private:
    const SimulationService& service_;
};

} // namespace scheduler
