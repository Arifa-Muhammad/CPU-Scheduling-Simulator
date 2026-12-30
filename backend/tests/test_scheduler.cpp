#include "models/Process.hpp"
#include "services/SimulationService.hpp"
#include "utils/JsonSerializer.hpp"

#include <cmath>
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

namespace {

int g_passed = 0;

Process makeProc(int id, int at, int bt, int pri = 1) {
    Process p;
    p.id = id;
    p.arrivalTime = at;
    p.burstTime = bt;
    p.priority = pri;
    p.remainingTime = bt;
    return p;
}

const Process& findProc(const std::vector<Process>& procs, int id) {
    for (std::size_t i = 0; i < procs.size(); ++i) {
        if (procs[i].id == id) {
            return procs[i];
        }
    }
    throw std::runtime_error("Process ID not found in result: " + std::to_string(id));
}

void assertTrue(bool cond, const std::string& msg) {
    if (!cond) {
        throw std::runtime_error("ASSERTION FAILED: " + msg);
    }
}

void assertEqInt(int actual, int expected, const std::string& msg) {
    if (actual != expected) {
        throw std::runtime_error(msg + " (expected " + std::to_string(expected) +
                                 ", got " + std::to_string(actual) + ")");
    }
}

void assertNear(double actual, double expected, double eps, const std::string& msg) {
    if (std::fabs(actual - expected) > eps) {
        throw std::runtime_error(msg + " (expected " + std::to_string(expected) +
                                 ", got " + std::to_string(actual) + ")");
    }
}

void runTest(const std::string& name, void (*fn)()) {
    fn();
    ++g_passed;
    std::cout << "[PASS] " << name << "\n";
}

scheduler::SimulationService g_service;

void testFcfsNormal() {
    auto procs = std::vector<Process>{
        makeProc(1, 0, 5, 2),
        makeProc(2, 1, 3, 1),
        makeProc(3, 2, 8, 3),
        makeProc(4, 3, 6, 2)
    };
    scheduler::SimulationConfig cfg{"FCFS", 2, true};
    auto res = g_service.simulate(procs, cfg);
    assertTrue(res.success, "FCFS should succeed");
    assertEqInt(findProc(res.processes, 1).completionTime, 5, "FCFS P1 CT");
    assertEqInt(findProc(res.processes, 2).completionTime, 8, "FCFS P2 CT");
    assertEqInt(findProc(res.processes, 3).completionTime, 16, "FCFS P3 CT");
    assertEqInt(findProc(res.processes, 4).completionTime, 22, "FCFS P4 CT");
    assertNear(res.metrics.base.averageTurnaroundTime, 11.25, 1e-6, "FCFS Avg TAT");
    assertNear(res.metrics.base.averageWaitingTime, 5.75, 1e-6, "FCFS Avg WT");
    assertNear(res.metrics.base.averageResponseTime, 5.75, 1e-6, "FCFS Avg RT");
    assertNear(res.metrics.base.cpuUtilization, 100.0, 1e-6, "FCFS CPU Util");
    assertEqInt(res.metrics.contextSwitches, 3, "FCFS context switches");
    assertTrue(!res.steps.empty(), "FCFS steps generated");
}

void testFcfsIdleGapAndEqualArrivals() {
    auto procs = std::vector<Process>{
        makeProc(1, 0, 2, 1),
        makeProc(2, 5, 3, 1),
        makeProc(3, 5, 4, 1)
    };
    scheduler::SimulationConfig cfg{"FCFS", 2, true};
    auto res = g_service.simulate(procs, cfg);
    assertTrue(res.success, "FCFS idle should succeed");
    assertEqInt(static_cast<int>(res.segments.size()), 4, "FCFS segments include idle gap");
    assertTrue(res.segments[1].idle, "Segment 1 should be idle");
    assertEqInt(res.segments[1].startTime, 2, "Idle start");
    assertEqInt(res.segments[1].endTime, 5, "Idle end");
    assertEqInt(findProc(res.processes, 2).startTime, 5, "Tie-break P2 before P3");
    assertEqInt(findProc(res.processes, 3).startTime, 8, "P3 after P2");
    assertEqInt(res.metrics.base.makespan, 12, "Makespan");
    assertEqInt(res.metrics.base.totalBusyTime, 9, "Busy time");
    assertEqInt(res.metrics.base.idleTime, 3, "Idle time");
    assertNear(res.metrics.base.cpuUtilization, 75.0, 1e-6, "CPU util");
}

void testSingleProcessLateArrival() {
    auto procs = std::vector<Process>{makeProc(1, 4, 6, 1)};
    const std::vector<std::string> algos = {"FCFS", "SJF", "SRTF", "PRIORITY_NP", "PRIORITY_P", "RR"};
    for (const auto& alg : algos) {
        scheduler::SimulationConfig cfg{alg, 2, true};
        auto res = g_service.simulate(procs, cfg);
        assertTrue(res.success, alg + " single proc should succeed");
        assertEqInt(findProc(res.processes, 1).startTime, 4, alg + " P1 start");
        assertEqInt(findProc(res.processes, 1).completionTime, 10, alg + " P1 CT");
        assertEqInt(findProc(res.processes, 1).turnaroundTime, 6, alg + " P1 TAT");
        assertEqInt(findProc(res.processes, 1).waitingTime, 0, alg + " P1 WT");
        assertEqInt(findProc(res.processes, 1).responseTime, 0, alg + " P1 RT");
        assertNear(res.metrics.base.cpuUtilization, 100.0, 1e-6, alg + " CPU util");
        assertEqInt(res.metrics.contextSwitches, 0, alg + " context switches");
    }
}

void testSjfTextbook() {
    // Silberschatz textbook example: P1(0,7), P2(2,4), P3(4,1), P4(5,4)
    auto procs = std::vector<Process>{
        makeProc(1, 0, 7, 1),
        makeProc(2, 2, 4, 1),
        makeProc(3, 4, 1, 1),
        makeProc(4, 5, 4, 1)
    };
    scheduler::SimulationConfig cfg{"SJF", 2, true};
    auto res = g_service.simulate(procs, cfg);
    assertTrue(res.success, "SJF should succeed");
    assertEqInt(findProc(res.processes, 1).completionTime, 7, "SJF P1 CT");
    assertEqInt(findProc(res.processes, 3).completionTime, 8, "SJF P3 CT");
    assertEqInt(findProc(res.processes, 2).completionTime, 12, "SJF P2 CT");
    assertEqInt(findProc(res.processes, 4).completionTime, 16, "SJF P4 CT");
    assertNear(res.metrics.base.averageWaitingTime, 4.0, 1e-6, "SJF Avg WT");
    assertNear(res.metrics.base.averageTurnaroundTime, 8.0, 1e-6, "SJF Avg TAT");
}

void testSrtfTextbookPreemption() {
    // Silberschatz textbook example: P1(0,8), P2(1,4), P3(2,9), P4(3,5)
    auto procs = std::vector<Process>{
        makeProc(1, 0, 8, 1),
        makeProc(2, 1, 4, 1),
        makeProc(3, 2, 9, 1),
        makeProc(4, 3, 5, 1)
    };
    scheduler::SimulationConfig cfg{"SRTF", 2, true};
    auto res = g_service.simulate(procs, cfg);
    assertTrue(res.success, "SRTF should succeed");
    assertEqInt(findProc(res.processes, 1).startTime, 0, "SRTF P1 retains first startTime");
    assertEqInt(findProc(res.processes, 1).responseTime, 0, "SRTF P1 RT");
    assertEqInt(findProc(res.processes, 1).completionTime, 17, "SRTF P1 CT");
    assertEqInt(findProc(res.processes, 2).completionTime, 5, "SRTF P2 CT");
    assertEqInt(findProc(res.processes, 3).completionTime, 26, "SRTF P3 CT");
    assertEqInt(findProc(res.processes, 4).completionTime, 10, "SRTF P4 CT");
    assertNear(res.metrics.base.averageWaitingTime, 6.5, 1e-6, "SRTF Avg WT");
    assertNear(res.metrics.base.averageTurnaroundTime, 13.0, 1e-6, "SRTF Avg TAT");
    assertEqInt(static_cast<int>(res.segments.size()), 5, "SRTF segment count");
    assertEqInt(res.metrics.contextSwitches, 4, "SRTF context switches");
}

void testSrtfTieAndIdle() {
    auto procs = std::vector<Process>{
        makeProc(1, 0, 3, 1),
        makeProc(2, 1, 2, 1), // ties P1 remaining (2) -> P1 stays running
        makeProc(3, 8, 2, 1)  // idle gap [5, 8]
    };
    scheduler::SimulationConfig cfg{"SRTF", 2, true};
    auto res = g_service.simulate(procs, cfg);
    assertTrue(res.success, "SRTF tie+idle should succeed");
    assertEqInt(findProc(res.processes, 1).completionTime, 3, "No thrashing on tie");
    assertEqInt(findProc(res.processes, 2).completionTime, 5, "P2 runs after P1");
    assertEqInt(res.metrics.base.idleTime, 3, "Idle gap recorded");
}

void testPriorityNpBothConventions() {
    auto procs = std::vector<Process>{
        makeProc(1, 0, 4, 2),
        makeProc(2, 0, 3, 1),
        makeProc(3, 0, 5, 1), // ties P2 -> P2 goes first (input order)
        makeProc(4, 0, 2, 3)
    };
    scheduler::SimulationConfig lowHigh{"PRIORITY_NP", 2, true};
    auto r1 = g_service.simulate(procs, lowHigh);
    assertTrue(r1.success, "Priority NP low-high");
    assertEqInt(findProc(r1.processes, 2).startTime, 0, "P2 first");
    assertEqInt(findProc(r1.processes, 3).startTime, 3, "P3 second (tie-break)");
    assertEqInt(findProc(r1.processes, 1).startTime, 8, "P1 third");
    assertEqInt(findProc(r1.processes, 4).startTime, 12, "P4 fourth");

    scheduler::SimulationConfig highHigh{"PRIORITY_NP", 2, false};
    auto r2 = g_service.simulate(procs, highHigh);
    assertTrue(r2.success, "Priority NP high-high");
    assertEqInt(findProc(r2.processes, 4).startTime, 0, "P4 first when higher=better");
    assertEqInt(findProc(r2.processes, 1).startTime, 2, "P1 second");
}

void testPriorityPreemptive() {
    auto procs = std::vector<Process>{
        makeProc(1, 0, 7, 3),
        makeProc(2, 2, 4, 1),
        makeProc(3, 4, 2, 2)
    };
    scheduler::SimulationConfig cfg{"PRIORITY_P", 2, true};
    auto res = g_service.simulate(procs, cfg);
    assertTrue(res.success, "Priority P should succeed");
    // P1 [0,2], P2 [2,6], P3 [6,8], P1 [8,13]
    assertEqInt(findProc(res.processes, 1).startTime, 0, "P1 retains first startTime");
    assertEqInt(findProc(res.processes, 1).responseTime, 0, "P1 RT=0");
    assertEqInt(findProc(res.processes, 2).completionTime, 6, "P2 CT=6");
    assertEqInt(findProc(res.processes, 3).completionTime, 8, "P3 CT=8");
    assertEqInt(findProc(res.processes, 1).completionTime, 13, "P1 CT=13");
    assertEqInt(res.metrics.contextSwitches, 3, "Priority P context switches");
}

void testRoundRobinStandardOrder() {
    auto procs = std::vector<Process>{
        makeProc(1, 0, 5, 1),
        makeProc(2, 1, 3, 1),
        makeProc(3, 2, 1, 1),
        makeProc(4, 3, 2, 1)
    };
    scheduler::SimulationConfig cfg{"RR", 2, true};
    auto res = g_service.simulate(procs, cfg);
    assertTrue(res.success, "RR should succeed");
    assertEqInt(findProc(res.processes, 1).completionTime, 11, "RR P1 CT");
    assertEqInt(findProc(res.processes, 2).completionTime, 10, "RR P2 CT");
    assertEqInt(findProc(res.processes, 3).completionTime, 5, "RR P3 CT");
    assertEqInt(findProc(res.processes, 4).completionTime, 9, "RR P4 CT");
    assertNear(res.metrics.base.averageTurnaroundTime, 7.25, 1e-6, "RR Avg TAT");
    assertNear(res.metrics.base.averageWaitingTime, 4.50, 1e-6, "RR Avg WT");
    assertNear(res.metrics.base.averageResponseTime, 1.75, 1e-6, "RR Avg RT");
    assertEqInt(static_cast<int>(res.segments.size()), 7, "RR keeps separate slices");
}

void testRoundRobinLargeQuantumMatchesFcfs() {
    auto procs = std::vector<Process>{
        makeProc(1, 0, 5, 1),
        makeProc(2, 1, 3, 1),
        makeProc(3, 2, 4, 1)
    };
    auto fcfs = g_service.simulate(procs, {"FCFS", 2, true});
    auto rr = g_service.simulate(procs, {"RR", 100, true});
    assertNear(rr.metrics.base.averageWaitingTime, fcfs.metrics.base.averageWaitingTime, 1e-6, "Large Q matches FCFS WT");
    assertNear(rr.metrics.base.averageTurnaroundTime, fcfs.metrics.base.averageTurnaroundTime, 1e-6, "Large Q matches FCFS TAT");
}

void testValidationErrors() {
    assertTrue(!g_service.simulate({}, {"FCFS", 2, true}).success, "Reject empty processes");
    assertTrue(!g_service.simulate({makeProc(1, -1, 5)}, {"FCFS", 2, true}).success, "Reject negative AT");
    assertTrue(!g_service.simulate({makeProc(1, 0, 0)}, {"FCFS", 2, true}).success, "Reject zero BT");
    assertTrue(!g_service.simulate({makeProc(1, 0, -3)}, {"FCFS", 2, true}).success, "Reject negative BT");
    assertTrue(!g_service.simulate({makeProc(1, 0, 3), makeProc(1, 1, 2)}, {"FCFS", 2, true}).success, "Reject duplicate ID");
    assertTrue(!g_service.simulate({makeProc(1, 0, 3)}, {"RR", 0, true}).success, "Reject zero quantum");
    assertTrue(!g_service.simulate({makeProc(1, 0, 3)}, {"RR", -2, true}).success, "Reject negative quantum");
    assertTrue(!g_service.simulate({makeProc(1, 0, 3)}, {"BOGUS", 2, true}).success, "Reject unknown algorithm");
}

void testComparisonAndJsonParsing() {
    nlohmann::json input = nlohmann::json::array({
        {{"id", "P1"}, {"arrivalTime", 0}, {"burstTime", 5}, {"priority", 2}},
        {{"id", "P2"}, {"arrivalTime", 1}, {"burstTime", 3}, {"priority", 1}},
        {{"id", "P3"}, {"arrivalTime", 2}, {"burstTime", 8}, {"priority", 3}},
        {{"id", "P4"}, {"arrivalTime", 3}, {"burstTime", 6}, {"priority", 2}}
    });
    auto parsed = scheduler::parseProcessesJson(input);
    assertTrue(parsed.ok, "JSON parser accepts P1..P4 labels");
    auto cmp = g_service.compare(parsed.processes, {}, {"FCFS", 2, true}, parsed.idToLabel);
    assertTrue(cmp.success, "Compare succeeds");
    assertEqInt(static_cast<int>(cmp.results.size()), 6, "Compare returns all 6 algorithms");

    auto serialized = scheduler::comparisonResultToJson(cmp, parsed.idToLabel);
    assertTrue(serialized["success"].get<bool>(), "Serialized comparison success");
    assertEqInt(static_cast<int>(serialized["results"].size()), 6, "Serialized 6 results");
    assertTrue(serialized["results"][0]["segments"][0]["processId"].get<std::string>() == "P1", "Label preserved in JSON");
}

} // namespace

int main() {
    try {
        runTest("FCFS normal dataset", testFcfsNormal);
        runTest("FCFS idle gap and equal arrivals", testFcfsIdleGapAndEqualArrivals);
        runTest("Single process late arrival (all 6 algorithms)", testSingleProcessLateArrival);
        runTest("SJF textbook dataset", testSjfTextbook);
        runTest("SRTF textbook preemption dataset", testSrtfTextbookPreemption);
        runTest("SRTF tie-break and idle gap", testSrtfTieAndIdle);
        runTest("Priority NP both conventions and tie-break", testPriorityNpBothConventions);
        runTest("Priority Preemptive", testPriorityPreemptive);
        runTest("Round Robin standard arrival-before-requeue", testRoundRobinStandardOrder);
        runTest("Round Robin large quantum matches FCFS", testRoundRobinLargeQuantumMatchesFcfs);
        runTest("Input validation edge cases", testValidationErrors);
        runTest("Comparison service and JSON serialization", testComparisonAndJsonParsing);

        std::cout << "\nALL " << g_passed << " TEST SUITES PASSED.\n";
        return 0;
    } catch (const std::exception& ex) {
        std::cerr << "\n[FAIL] " << ex.what() << "\n";
        return 1;
    }
}
