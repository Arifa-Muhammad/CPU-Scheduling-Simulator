cmake_minimum_required(VERSION 3.10)
project(cpu_scheduler VERSION 0.1.0 LANGUAGES CXX)

# GCC 6.3 is the compiler installed on the development machine.
# C++14 is fully supported there. Phase 8 (Crow) needs C++17 and a
# newer compiler; raise this standard at that point.
set(CMAKE_CXX_STANDARD 14)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

add_executable(scheduler
    src/main.cpp
    src/core/Metrics.cpp
    src/core/Timeline.cpp
    src/algorithms/fcfs.cpp
)

target_include_directories(scheduler PRIVATE ${CMAKE_SOURCE_DIR}/src)

if(MSVC)
    target_compile_options(scheduler PRIVATE /W4)
else()
    target_compile_options(scheduler PRIVATE -Wall -Wextra -pedantic)
endif()
