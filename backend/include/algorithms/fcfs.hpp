#pragma once

#include "models/Process.hpp"

#include <cstddef>
#include <vector>

// First Come First Serve (non-preemptive).
//
// The CPU runs the process that arrived first and does not switch away
// until that process finishes. If two processes arrive at the same time,
// the one entered first is dispatched first (input order).
//
// Writes start time, completion time, turnaround time, waiting time,
// and response time on each process. Returns dispatch order as indices
// into `processes` (not process IDs).

std::vector<std::size_t> runFcfs(std::vector<Process>& processes);
