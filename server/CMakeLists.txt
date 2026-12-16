cmake_minimum_required(VERSION 3.15)

project(CoffeeShopLab2 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(coffee_shop_app
    src/main.cpp
    src/drink.cpp
    src/coffee_drink.cpp
    src/tea_drink.cpp
    src/cold_drink.cpp
)

target_include_directories(coffee_shop_app PRIVATE include)