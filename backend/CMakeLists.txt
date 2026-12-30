cmake_minimum_required(VERSION 3.14)
project(cpu_scheduler_backend VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

find_package(Threads REQUIRED)

# Reusable scheduling engine library (completely decoupled from HTTP/API layer).
add_library(scheduler_core STATIC
    src/core/Metrics.cpp
    src/core/Timeline.cpp
    src/algorithms/fcfs.cpp
    src/algorithms/SchedulerHelpers.cpp
    src/algorithms/FcfsScheduler.cpp
    src/algorithms/SjfScheduler.cpp
    src/algorithms/SrtfScheduler.cpp
    src/algorithms/PriorityNpScheduler.cpp
    src/algorithms/PriorityPScheduler.cpp
    src/algorithms/RoundRobinScheduler.cpp
    src/utils/Validator.cpp
    src/services/SimulationService.cpp
    src/utils/JsonSerializer.cpp
)

target_include_directories(scheduler_core PUBLIC
    ${CMAKE_CURRENT_SOURCE_DIR}/include
    ${CMAKE_CURRENT_SOURCE_DIR}/third_party
)

if(MSVC)
    target_compile_options(scheduler_core PRIVATE /W4)
else()
    target_compile_options(scheduler_core PRIVATE -Wall -Wextra -pedantic)
endif()

# REST API server executable.
add_executable(scheduler_api
    src/main.cpp
    src/controllers/ScheduleController.cpp
)
target_link_libraries(scheduler_api PRIVATE scheduler_core Threads::Threads)
if(WIN32)
    target_link_libraries(scheduler_api PRIVATE ws2_32)
endif()

# Preserved CLI executable from the original project.
add_executable(scheduler_cli
    src/cli_main.cpp
)
target_link_libraries(scheduler_cli PRIVATE scheduler_core)

# Automated unit test executable.
enable_testing()
add_executable(scheduler_tests
    tests/test_scheduler.cpp
)
target_link_libraries(scheduler_tests PRIVATE scheduler_core)
add_test(NAME SchedulerUnitTests COMMAND scheduler_tests)
