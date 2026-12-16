#pragma once

#include "coffee_shop/drink.h"
#include <string>

class CoffeeDrink final : public Drink {
public:
    CoffeeDrink(std::string name, std::string description,
                double price, int volume, int quantity,
                std::string coffeeType);

    std::string type() const override;
    std::string describe() const override;

    const std::string& coffeeType() const noexcept;

    int quantityAvailable() const override;
    bool sell() override;
    void restock() override;

private:
    std::string coffeeType_;
    int quantityTotal_;
    int quantityAvailable_;
};