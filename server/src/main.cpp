#include "coffee_shop/drink.h"
#include <iostream>
#include <vector>

int main() {
    std::vector<Drink> menu;
    menu.emplace_back("Капучино", "Классический эспрессо с молочной пенкой", 250.0, 300);
    menu.emplace_back("Латте", "Мягкий кофейный напиток", 280.0, 400);
    menu.emplace_back("Американо", "Эспрессо с горячей водой", 180.0, 250);
    menu.emplace_back("Раф", "Сливочный кофе с ванилью", 300.0, 350);
    menu.emplace_back("Флэт Уайт", "Двойной эспрессо с молоком", 260.0, 200);

    for (const auto& drink : menu) {
        std::cout << drink.describe() << '\n';
    }

    try {
        Drink invalid("", "Без названия", 100.0, 200);
    }
    catch (const std::invalid_argument& e) {
        std::cout << "\nОжидаемая ошибка: " << e.what() << '\n';
    }
    return 0;
}