import type { Drink } from "../types";

export function DrinkCard({ drink, onSell }: { drink: Drink; onSell: (id: string) => void }) {
    const isOutOfStock = drink.availablePortions === 0;

    return (
        <article className="drink-card">
            <h2 className="drink-name">
                {drink.name} {"\u2014"} {/* Тире */}
                {isOutOfStock ? (
                    <span className="out-of-stock">{"\u041d\u0435\u0442 \u0432 \u043d\u0430\u043b\u0438\u0447\u0438\u0438"}</span>
                ) : (
                    <span className="stock-count">
                        {drink.availablePortions} {"\u0448\u0442."}
                    </span>
                )}
            </h2>

            <div className="drink-footer">
                <span className="drink-price">{drink.price.toFixed(2)} BYN</span>
                <span className="drink-volume">{drink.volume} {"\u043c\u043b"}</span>
            </div>

            {/* Кнопка продажи */}
            <button
                className="sell-btn"
                onClick={() => onSell(drink.id)}
                disabled={isOutOfStock}
            >
                {isOutOfStock ? "\u041d\u0435\u0442 \u0432 \u043d\u0430\u043b\u0438\u0447\u0438\u0438" : "\u041f\u0440\u043e\u0434\u0430\u0442\u044c"}
            </button>
        </article>
    );
}