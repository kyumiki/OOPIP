#include "coffee_shop/drink.h"

#include <stdexcept>
#include <utility>

Drink::Drink(std::string name, std::string description,
             double price, int volume, int quantity)
    : name_(std::move(name)), description_(std::move(description)),
      price_(price), volume_(volume),
      quantityTotal_(quantity), quantityAvailable_(quantity) {
    validate();
}

void Drink::validate() const {
    if (name_.empty()) throw std::invalid_argument("Название напитка не задано");
    if (description_.empty()) throw std::invalid_argument("Описание напитка не задано");
    if (price_ <= 0) throw std::invalid_argument("Цена должна быть больше нуля");
    if (volume_ <= 0) throw std::invalid_argument("Объём должен быть больше нуля");
    if (quantityTotal_ < 1) throw std::invalid_argument("Количество напитков должно быть не меньше 1");
}

bool Drink::sell() {
    if (quantityAvailable_ == 0) return false;
    --quantityAvailable_;
    return true;
}

void Drink::restock() {
    if (quantityAvailable_ == quantityTotal_)
        throw std::logic_error("Запас напитков уже полностью восстановлен");
    ++quantityAvailable_;
}

std::string Drink::describe() const {
    return name_ + " — " + description_ +
        ", " + std::to_string(volume_) + " мл" +
        ", " + std::to_string(price_) + " руб." +
        " (доступно " + std::to_string(quantityAvailable_) +
        " из " + std::to_string(quantityTotal_) + ")";
}