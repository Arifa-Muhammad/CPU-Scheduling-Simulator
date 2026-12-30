#pragma once

// One job submitted to the scheduler.
//
// Input fields (id, arrival, burst, priority) come from the user.
// Result fields are filled by the scheduling algorithm and are not
// meaningful until that algorithm has run.
//
// Priority convention used by the priority algorithms later:
// a smaller number is more important (1 outranks 2). FCFS ignores it.

struct Process {
    int id;
    int arrivalTime;
    int burstTime;
    int priority;

    // Burst time still left to run.
    // Non-preemptive algorithms consume it in one shot.
    // Preemptive algorithms will decrement it slice by slice.
    int remainingTime;

    // First moment this process receives the CPU. -1 until it runs.
    int startTime;

    int completionTime;
    int turnaroundTime; // completionTime - arrivalTime
    int waitingTime;    // turnaroundTime - burstTime
    int responseTime;   // startTime - arrivalTime

    Process()
        : id(0),
          arrivalTime(0),
          burstTime(0),
          priority(0),
          remainingTime(0),
          startTime(-1),
          completionTime(0),
          turnaroundTime(0),
          waitingTime(0),
          responseTime(0) {}
};
