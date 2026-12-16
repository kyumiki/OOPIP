#include "coffee_shop/coffee_drink.h"
#include <stdexcept>
#include <utility>
#include <sstream>
#include <iomanip>

CoffeeDrink::CoffeeDrink(std::string name, std::string description,
                         double price, int volume, int quantity,
                         std::string coffeeType)
    : Drink(std::move(name), std::move(description), price, volume),
      coffeeType_(std::move(coffeeType)),
      quantityTotal_(quantity),
      quantityAvailable_(quantity) {

    if (quantity < 1)
        throw std::invalid_argument("Количество должно быть не меньше 1");

    if (coffeeType_.empty())
        throw std::invalid_argument("Вид кофе не задан");
}

std::string CoffeeDrink::type() const { return "Кофе"; }

std::string CoffeeDrink::describe() const {
    std::ostringstream priceText;
    priceText << std::fixed << std::setprecision(2) << price_;

    return name_ + " — " + description_ +
           ", сорт: " + coffeeType_ +
           ", объём: " + std::to_string(volume_) + " мл" +
           ", цена: " + priceText.str() + " руб." +
           ", доступно: " + std::to_string(quantityAvailable_) +
           " из " + std::to_string(quantityTotal_);
}

const std::string& CoffeeDrink::coffeeType() const noexcept { return coffeeType_; }
int CoffeeDrink::quantityAvailable() const { return quantityAvailable_; }

bool CoffeeDrink::sell() {
    if (quantityAvailable_ <= 0)
        return false;
    --quantityAvailable_;
    return true;
}

void CoffeeDrink::restock() {
    if (quantityAvailable_ < quantityTotal_)
        ++quantityAvailable_;
}