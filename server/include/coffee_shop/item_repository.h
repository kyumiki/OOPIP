#pragma once
#include "coffee_shop/drink.h"

#include <memory>
#include <string>
#include <vector>

class IItemRepository {
public:
    virtual ~IItemRepository() = default;

    virtual std::vector<const Drink*> findAll() const = 0;

    virtual const Drink* findByName(const std::string& name) const = 0;
    virtual Drink* findByName(const std::string& name) = 0;

    virtual void save(std::unique_ptr<Drink> drink) = 0;
    virtual bool remove(const std::string& name) = 0;
};
