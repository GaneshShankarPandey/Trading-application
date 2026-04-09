cmake_minimum_required(VERSION 3.10)
project(trade-app)

set(CMAKE_CXX_STANDARD 17)
add_definitions(-D_WIN32_WINNT=0x0A00)

include_directories(
    ${CMAKE_CURRENT_SOURCE_DIR}
    ${CMAKE_CURRENT_SOURCE_DIR}/../libs
)

add_executable(trade-app
    main.cpp
    trade.cpp
    db.cpp
    routes.cpp
    ../libs/sqlite3.c
)

target_link_libraries(trade-app ws2_32)