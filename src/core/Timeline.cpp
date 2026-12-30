#include "core/Timeline.hpp"

std::vector<GanttSegment> buildFcfsGantt(
    const std::vector<Process>& processes,
    const std::vector<std::size_t>& order) {
    std::vector<GanttSegment> segments;
    segments.reserve(order.size() * 2);

    int previousEnd = -1;

    for (std::size_t step = 0; step < order.size(); ++step) {
        const std::size_t index = order[step];
        if (index >= processes.size()) {
            continue;
        }

        const Process& process = processes[index];
        if (process.startTime < 0 || process.completionTime < process.startTime) {
            continue;
        }

        if (previousEnd >= 0 && process.startTime > previousEnd) {
            GanttSegment idle;
            idle.idle = true;
            idle.processId = 0;
            idle.startTime = previousEnd;
            idle.endTime = process.startTime;
            segments.push_back(idle);
        }

        GanttSegment busy;
        busy.idle = false;
        busy.processId = process.id;
        busy.startTime = process.startTime;
        busy.endTime = process.completionTime;
        segments.push_back(busy);

        previousEnd = process.completionTime;
    }

    return segments;
}
