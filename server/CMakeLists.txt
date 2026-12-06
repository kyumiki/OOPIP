cmake_minimum_required(VERSION 3.20)
project(coffee_shop_server CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include_directories(include)

add_executable(coffee_shop_app src/main.cpp src/drink.cpp)