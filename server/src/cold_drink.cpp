#include "coffee_shop/cold_drink.h"
#include <stdexcept>
#include <utility>
#include <sstream>
#include <iomanip>

ColdDrink::ColdDrink(std::string name, std::string description,
                     double price, int volume, int quantity,
                     bool carbonated)
    : Drink(std::move(name), std::move(description), price, volume),
      carbonated_(carbonated),
      quantityTotal_(quantity),
      quantityAvailable_(quantity) {

    if (quantity < 1)
        throw std::invalid_argument("Количество должно быть не меньше 1");
}

std::string ColdDrink::type() const { return "Холодный напиток"; }

std::string ColdDrink::describe() const {
    std::ostringstream priceText;
    priceText << std::fixed << std::setprecision(2) << price_;

    return name_ + " — " + description_ +
           (carbonated_ ? ", газированный" : ", негазированный") +
           ", объём: " + std::to_string(volume_) + " мл" +
           ", цена: " + priceText.str() + " руб." +
           ", доступно: " + std::to_string(quantityAvailable_) +
           " из " + std::to_string(quantityTotal_);
}

bool ColdDrink::isCarbonated() const noexcept { return carbonated_; }
int ColdDrink::quantityAvailable() const { return quantityAvailable_; }

bool ColdDrink::sell() {
    if (quantityAvailable_ <= 0)
        return false;
    --quantityAvailable_;
    return true;
}

void ColdDrink::restock() {
    if (quantityAvailable_ < quantityTotal_)
        ++quantityAvailable_;
}