#pragma once

#include "coffee_shop/drink.h"
#include <string>

class TeaDrink final : public Drink {
public:
    TeaDrink(std::string name, std::string description,
             double price, int volume, int quantity,
             std::string teaType, int brewingTime);

    std::string type() const override;
    std::string describe() const override;

    const std::string& teaType() const noexcept;
    int brewingTime() const noexcept;

    int quantityAvailable() const override;
    bool sell() override;
    void restock() override;

private:
    std::string teaType_;
    int brewingTime_;
    int quantityTotal_;
    int quantityAvailable_;
};