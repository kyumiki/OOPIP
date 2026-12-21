#pragma once
#include "coffee_shop/item_repository.h"

#include <memory>
#include <stdexcept>
#include <string>
#include <utility>
#include <vector>

class DrinkService {
public:
    explicit DrinkService(IItemRepository& repo) : repo_(repo) {}

    std::vector<const Drink*> catalogue() const {
        return repo_.findAll();
    }

    void add(std::unique_ptr<Drink> drink) {
        repo_.save(std::move(drink));
    }

    const Drink& get(const std::string& name) const {
        const auto* drink = repo_.findByName(name);

        if (!drink) {
            throw std::runtime_error(
                "Напиток не найден: " + name);
        }

        return *drink;
    }

    Drink& getMutable(const std::string& name) {
        auto* drink = repo_.findByName(name);

        if (!drink) {
            throw std::runtime_error(
                "Напиток не найден: " + name);
        }

        return *drink;
    }

private:
    IItemRepository& repo_;
};
