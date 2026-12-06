#include "coffee_shop/drink.h"
#include <stdexcept>
#include <utility>

Drink::Drink(std::string name, std::string description, double price, int volume)
    : name_(std::move(name)), description_(std::move(description)),
    price_(price), volume_(volume) {
    validate();
}

void Drink::validate() const {
    if (name_.empty()) throw std::invalid_argument("Название не задано");
    if (price_ < 0) throw std::invalid_argument("Цена не может быть отрицательной");
    if (volume_ <= 0) throw std::invalid_argument("Объем должен быть больше нуля");
}

std::string Drink::describe() const {
    return name_ + " (" + std::to_string(volume_) + " мл) - " +
        std::to_string(price_) + " руб. " + description_;
}