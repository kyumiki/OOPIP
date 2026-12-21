#include "coffee_shop/drink.h"
#include "coffee_shop/coffee_drink.h"
#include "coffee_shop/tea_drink.h"
#include "coffee_shop/cold_drink.h"
#include "coffee_shop/fake_repository.h"
#include "coffee_shop/in_memory_item_repository.h"
#include "coffee_shop/drink_service.h"

#include <iostream>
#include <vector>
#include <memory>
#include <algorithm>
#include <clocale>
#include <stdexcept>
#include <windows.h>

void printByRef(const Drink& drink) {
    std::cout << drink.describe() << '\n';
}

void printAll(const std::vector<std::unique_ptr<Drink>>& menu) {
    for (const auto& drink : menu) {
        printByRef(*drink);
    }
}

int main() {
    SetConsoleCP(65001);
    SetConsoleOutputCP(65001);
    setlocale(LC_ALL, ".UTF8");

    try {
        std::vector<std::unique_ptr<Drink>> menu;

        menu.push_back(std::make_unique<CoffeeDrink>(
            "Капучино", "Эспрессо с молочной пеной",
            5.50, 300, 3, "Арабика"
        ));

        menu.push_back(std::make_unique<CoffeeDrink>(
            "Латте", "Кофе с большим количеством молока",
            6.00, 400, 2, "Арабика"
        ));

        menu.push_back(std::make_unique<CoffeeDrink>(
            "Американо", "Эспрессо с горячей водой",
            4.50, 250, 1, "Робуста"
        ));

        menu.push_back(std::make_unique<TeaDrink>(
            "Зелёный чай", "Классический зелёный чай",
            3.50, 300, 5, "Зелёный", 5
        ));

        menu.push_back(std::make_unique<TeaDrink>(
            "Чёрный чай", "Крепкий чёрный чай",
            3.00, 250, 4, "Чёрный", 4
        ));

        menu.push_back(std::make_unique<ColdDrink>(
            "Лимонад", "Освежающий лимонад",
            3.80, 500, 6, true
        ));

        menu.push_back(std::make_unique<ColdDrink>(
            "Морс", "Ягодный напиток",
            3.50, 400, 4, false
        ));

        std::sort(menu.begin(), menu.end(),
            [](const std::unique_ptr<Drink>& a,
               const std::unique_ptr<Drink>& b) {
                return a->name() < b->name();
            });

        std::cout << "=== МЕНЮ КОФЕЙНИ ===\n";
        printAll(menu);

        std::cout << "\n=== ТИПЫ НАПИТКОВ ===\n";

        for (const auto& drink : menu) {
            std::cout << drink->name()
                      << " — " << drink->type() << '\n';
        }

        std::cout << "\n=== ПРОДАЖА ===\n";

        if (menu[0]->sell()) {
            std::cout << "Напиток " << menu[0]->name()
                      << " успешно продан.\n";
        } else {
            std::cout << "Напитка нет в наличии.\n";
        }

        std::cout << "Остаток: "
                  << menu[0]->quantityAvailable() << '\n';

        menu[0]->restock();

        std::cout << "После пополнения: "
                  << menu[0]->quantityAvailable() << '\n';

        std::cout << "\n=== ПРОВЕРКА FAKE REPOSITORY ===\n";

        FakeRepository fakeRepository;
        DrinkService service(fakeRepository);

        service.add(std::make_unique<CoffeeDrink>(
            "Раф", "Кофе со сливками и ванилью",
            7.00, 300, 5, "Арабика"
        ));

        std::cout << "Добавлено напитков: "
                  << fakeRepository.saved() << '\n';

        std::cout << "Напитки в каталоге:\n";

        for (const Drink* drink : service.catalogue()) {
            std::cout << drink->describe() << '\n';
        }

        std::cout << "Поиск напитка: "
                  << service.get("Раф").name() << '\n';

        std::cout << "\n=== ПРОВЕРКА IN-MEMORY REPOSITORY ===\n";

        InMemoryItemRepository memoryRepository;
        DrinkService memoryService(memoryRepository);

        memoryService.add(std::make_unique<TeaDrink>(
            "Матча", "Японский зелёный чай",
            8.00, 300, 3, "Матча", 3
        ));

        std::cout << "Каталог:\n";

        for (const Drink* drink : memoryService.catalogue()) {
            std::cout << drink->describe() << '\n';
        }

        std::cout << "Поиск напитка: "
                  << memoryService.get("Матча").name() << '\n';

    } catch (const std::exception& e) {
        std::cout << "Ошибка: " << e.what() << '\n';
        return 1;
    }

    return 0;
}