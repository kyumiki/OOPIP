#include "coffee_shop/drink.h"
#include <stdexcept>
#include <utility>

Drink::Drink(std::string name, std::string description,
             double price, int volume)
    : name_(std::move(name)),
      description_(std::move(description)),
      price_(price),
      volume_(volume) {

    if (name_.empty())
        throw std::invalid_argument("Название напитка не задано");

    if (description_.empty())
        throw std::invalid_argument("Описание напитка не задано");

    if (price_ <= 0)
        throw std::invalid_argument("Цена должна быть больше нуля");

    if (volume_ <= 0)
        throw std::invalid_argument("Объём должен быть больше нуля");
}

const std::string& Drink::name() const noexcept { return name_; }
const std::string& Drink::description() const noexcept { return description_; }

double Drink::price() const noexcept { return price_; }
int Drink::volume() const noexcept { return volume_; }