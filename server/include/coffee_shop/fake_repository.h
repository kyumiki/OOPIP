#pragma once
#include "coffee_shop/item_repository.h"

#include <memory>
#include <string>
#include <utility>
#include <vector>

class FakeRepository final : public IItemRepository {
public:
    std::vector<const Drink*> findAll() const override {
        std::vector<const Drink*> result;

        for (const auto& drink : items_) {
            result.push_back(drink.get());
        }

        return result;
    }

    const Drink* findByName(const std::string& name) const override {

        for (const auto& drink : items_) {
            if (drink->name() == name) {
                return drink.get();
            }
        }

        return nullptr;
    }

    Drink* findByName(const std::string& name) override {

        for (const auto& drink : items_) {
            if (drink->name() == name) {
                return drink.get();
            }
        }

        return nullptr;
    }

    void save(std::unique_ptr<Drink> drink) override {
        ++saved_;
        items_.push_back(std::move(drink));
    }

    bool remove(const std::string&) override {
        return false;
    }

    int saved() const noexcept {
        return saved_;
    }

private:
    std::vector<std::unique_ptr<Drink>> items_;
    int saved_ = 0;
};