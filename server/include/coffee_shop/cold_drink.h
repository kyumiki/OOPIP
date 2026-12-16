#pragma once

#include "coffee_shop/drink.h"

class ColdDrink final : public Drink {
public:
    ColdDrink(std::string name, std::string description,
              double price, int volume, int quantity,
              bool carbonated);

    std::string type() const override;
    std::string describe() const override;

    bool isCarbonated() const noexcept;

    int quantityAvailable() const override;
    bool sell() override;
    void restock() override;

private:
    bool carbonated_;
    int quantityTotal_;
    int quantityAvailable_;
};