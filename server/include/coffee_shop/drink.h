
#pragma once

#include <string>

class Drink {
public:
    Drink(std::string name, std::string description,
          double price, int volume, int quantity);

    const std::string& name() const noexcept { return name_; }
    const std::string& description() const noexcept { return description_; }
    double price() const noexcept { return price_; }
    int volume() const noexcept { return volume_; }
    int quantityTotal() const noexcept { return quantityTotal_; }
    int quantityAvailable() const noexcept { return quantityAvailable_; }

    bool sell();       // false, если напитка нет в наличии
    void restock();    // исключение, если количество уже восстановлено
    std::string describe() const;

private:
    void validate() const;

    std::string name_;
    std::string description_;
    double price_ = 0.0;
    int volume_ = 0;
    int quantityTotal_ = 0;
    int quantityAvailable_ = 0;
};
