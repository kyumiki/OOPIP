#include "coffee_shop/drink.h"
#include <iostream>
#include <vector>
#include <stdexcept>

int main() {
    std::vector<Drink> menu;

    menu.emplace_back("Капучино", "Классический эспрессо с молочной пеной", 4.50, 300, 3);
    menu.emplace_back("Латте", "Мягкий кофейный напиток", 5.00, 400, 2);
    menu.emplace_back("Американо", "Эспрессо с горячей водой", 3.50, 250, 1);
    menu.emplace_back("Раф", "Сливочный кофе с ванилью", 5.50, 350, 4);
    menu.emplace_back("Флэт Уайт", "Двойной эспрессо с молоком", 4.80, 200, 2);

    for (const auto& drink : menu)
        std::cout << drink.describe() << '\n';

    std::cout << "\nПродажа: "
              << (menu[0].sell() ? "успешно" : "нет в наличии") << '\n';

    try {
        Drink invalid("", "Напиток без названия", 5.00, 250, 1);
    } catch (const std::invalid_argument& e) {
        std::cout << "Ожидаемая ошибка: " << e.what() << '\n';
    }

    return 0;
}