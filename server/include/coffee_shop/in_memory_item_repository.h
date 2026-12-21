#pragma once
#include "coffee_shop/item_repository.h"

#include <map>
#include <memory>
#include <string>
#include <utility>
#include <vector>
#include <stdexcept>

class InMemoryItemRepository final : public IItemRepository {
public:
    std::vector<const Drink*> findAll() const override {
        std::vector<const Drink*> result;
        result.reserve(data_.size());

        for (const auto& entry : data_) {
            result.push_back(entry.second.get());
        }

        return result;
    }

    const Drink* findByName(const std::string& name) const override {
        const auto it = data_.find(name);
        return it == data_.end() ? nullptr : it->second.get();
    }

    Drink* findByName(const std::string& name) override {
        const auto it = data_.find(name);
        return it == data_.end() ? nullptr : it->second.get();
    }

    void save(std::unique_ptr<Drink> drink) override {
        if (!drink) {
            throw std::invalid_argument("Нельзя сохранить пустой напиток");
        }

        const std::string name = drink->name();
        data_[name] = std::move(drink);
    }

    bool remove(const std::string& name) override {
        return data_.erase(name) > 0;
    }

private:
    std::map<std::string, std::unique_ptr<Drink>> data_;
};