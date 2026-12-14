cmake_minimum_required(VERSION 3.20)
project(wall_aim_study C)

set(H1_PORT beta8 CACHE STRING "Archived H1 engine port")
if(NOT H1_PORT MATCHES "^beta[6789]$")
    message(FATAL_ERROR "Choose a format-3 host port (beta6 through beta9)")
endif()
set(H1_NETWORK_REPLAY_FIXES ON)
file(TO_CMAKE_PATH "${H1_SOURCE}" H1_SOURCE)
get_filename_component(ports "${CMAKE_CURRENT_SOURCE_DIR}/../../engines" ABSOLUTE)
add_subdirectory("${ports}/${H1_PORT}/native" simulator)

# Only this offline target replaces the full viewer writer. The simulator,
# roster logic, deterministic build flags and replay self-checks are shared.
get_target_property(host_sources blampc SOURCES)
list(FILTER host_sources EXCLUDE REGEX "(^|/)beta3/export\\.c$")
set_property(TARGET blampc PROPERTY SOURCES "${host_sources}")
target_sources(blampc PRIVATE "${CMAKE_CURRENT_SOURCE_DIR}/probe.c")
set_property(SOURCE "${CMAKE_CURRENT_SOURCE_DIR}/probe.c" TARGET_DIRECTORY blampc
    APPEND PROPERTY COMPILE_DEFINITIONS WALL_AIM_PORT="${H1_PORT}")
target_include_directories(blampc PRIVATE "${H1_SOURCE}/host")
set_target_properties(blampc PROPERTIES OUTPUT_NAME "wall-aim-${H1_PORT}"
    RUNTIME_OUTPUT_DIRECTORY_RELEASE "${CMAKE_BINARY_DIR}/bin")
