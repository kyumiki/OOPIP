
#pragma once

#include <string>

class Drink {
public:
    virtual ~Drink() = default;

    virtual std::string type() const = 0;
    virtual std::string describe() const = 0;

    const std::string& name() const noexcept;
    const std::string& description() const noexcept;

    double price() const noexcept;
    int volume() const noexcept;

    virtual int quantityAvailable() const { return 0; }
    virtual bool sell() { return false; }
    virtual void restock() {}

protected:
    Drink(std::string name, std::string description,
          double price, int volume);

    std::string name_;
    std::string description_;
    double price_;
    int volume_;
};