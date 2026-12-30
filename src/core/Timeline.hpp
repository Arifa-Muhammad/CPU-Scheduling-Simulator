#pragma once

#include "models/Process.hpp"
#include "models/Schedule.hpp"

#include <cstddef>
#include <vector>

// Converts a finished FCFS run into Gantt segments.
//
// Reads startTime and completionTime already written by runFcfs, in the
// dispatch order that function returned. Does not change processes and
// does not make scheduling decisions.
//
// An idle segment is inserted when the next process starts strictly
// after the previous process completes. Time before the first dispatch
// is omitted, matching the metrics window (idle before the first arrival
// is outside makespan).

std::vector<GanttSegment> buildFcfsGantt(
    const std::vector<Process>& processes,
    const std::vector<std::size_t>& order);
