#pragma once

// One contiguous block on the CPU timeline.
//
// idle is the idle indicator. When idle is true, the CPU had no ready
// process, and processId is 0. When idle is false, processId is the
// process that held the CPU over [startTime, endTime). endTime is the
// next boundary (the completion time of that block).

struct GanttSegment {
    bool idle;
    int processId;
    int startTime;
    int endTime;

    GanttSegment()
        : idle(false),
          processId(0),
          startTime(0),
          endTime(0) {}
};
