import { useState } from "react";
import { DrinkCard } from "./components/DrinkCard";
import type { Drink } from "./types";

const initialDrinks: Drink[] = [
    { id: "d1", name: "\u041a\u0430\u043f\u0443\u0447\u0438\u043d\u043e", price: 4.50, volume: 300, totalPortions: 3, availablePortions: 3 }, // Капучино
    { id: "d2", name: "\u041b\u0430\u0442\u0442\u0435", price: 5.00, volume: 400, totalPortions: 2, availablePortions: 2 }, // Латте
    { id: "d3", name: "\u0410\u043c\u0435\u0440\u0438\u043a\u0430\u043d\u043e", price: 3.50, volume: 250, totalPortions: 1, availablePortions: 1 }, // Американо
    { id: "d4", name: "\u042d\u0441\u043f\u0440\u0435\u0441\u0441\u043e", price: 3.00, volume: 50, totalPortions: 4, availablePortions: 4 }, // Эспрессо
    { id: "d5", name: "\u0413\u043e\u0440\u044f\u0447\u0438\u0439 \u0448\u043e\u043a\u043e\u043b\u0430\u0434", price: 6.00, volume: 300, totalPortions: 2, availablePortions: 2 }, // Горячий шоколад
];

export default function App() {
    const [drinks, setDrinks] = useState<Drink[]>(initialDrinks);

    // Функция продажи: уменьшает количество доступных порций
    const handleSell = (id: string) => {
        setDrinks((prevDrinks) =>
            prevDrinks.map((drink) => {
                if (drink.id === id && drink.availablePortions > 0) {
                    return { ...drink, availablePortions: drink.availablePortions - 1 };
                }
                return drink;
            })
        );
    };

    return (
        <div className="app-container">
            <h1 className="page-title">{"\u041a\u043e\u0444\u0435\u0439\u043d\u044f"}</h1>

            <div className="menu-grid">
                {drinks.map((drink) => (
                    <DrinkCard key={drink.id} drink={drink} onSell={handleSell} />
                ))}
            </div>
        </div>
    );
}