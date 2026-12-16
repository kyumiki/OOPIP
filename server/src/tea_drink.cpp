#include "coffee_shop/tea_drink.h"
#include <stdexcept>
#include <utility>
#include <sstream>
#include <iomanip>

TeaDrink::TeaDrink(std::string name, std::string description,
                   double price, int volume, int quantity,
                   std::string teaType, int brewingTime)
    : Drink(std::move(name), std::move(description), price, volume),
      teaType_(std::move(teaType)),
      brewingTime_(brewingTime),
      quantityTotal_(quantity),
      quantityAvailable_(quantity) {

    if (quantity < 1)
        throw std::invalid_argument("Количество должно быть не меньше 1");

    if (teaType_.empty())
        throw std::invalid_argument("Вид чая не задан");

    if (brewingTime_ <= 0)
        throw std::invalid_argument("Время заваривания должно быть больше нуля");
}

std::string TeaDrink::type() const { return "Чай"; }

std::string TeaDrink::describe() const {
    std::ostringstream priceText;
    priceText << std::fixed << std::setprecision(2) << price_;

    return name_ + " — " + description_ +
           ", сорт: " + teaType_ +
           ", заваривание: " + std::to_string(brewingTime_) + " мин" +
           ", объём: " + std::to_string(volume_) + " мл" +
           ", цена: " + priceText.str() + " руб." +
           ", доступно: " + std::to_string(quantityAvailable_) +
           " из " + std::to_string(quantityTotal_);
}

const std::string& TeaDrink::teaType() const noexcept { return teaType_; }
int TeaDrink::brewingTime() const noexcept { return brewingTime_; }
int TeaDrink::quantityAvailable() const { return quantityAvailable_; }

bool TeaDrink::sell() {
    if (quantityAvailable_ <= 0)
        return false;
    --quantityAvailable_;
    return true;
}

void TeaDrink::restock() {
    if (quantityAvailable_ < quantityTotal_)
        ++quantityAvailable_;
}