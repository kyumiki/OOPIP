import type { ReactNode } from "react";
import { formatPrice } from "../rules";
import type { Drink } from "../types";
import { DrinkDetails } from "./DrinkDetails";

// Только отображает напиток; кнопки передаёт тот, кто знает, что они делают.
export function DrinkCard({ drink, children }: { drink: Drink; children?: ReactNode }) {
  const isOutOfStock = drink.availablePortions === 0;
  return (
    <article className="drink-card">
      <h3 className="drink-name">{drink.name}</h3>
      <DrinkDetails drink={drink} />
      <p className="drink-description">{drink.description}</p>
      <p className={isOutOfStock ? "out-of-stock" : "stock-count"}>
        {isOutOfStock
          ? "Нет в наличии"
          : `Осталось: ${drink.availablePortions} из ${drink.totalPortions}`}
      </p>
      <div className="drink-footer">
        <span className="drink-price">{formatPrice(drink.price)}</span>
        <span className="drink-volume">{drink.volume} мл</span>
      </div>
      {children}
    </article>
  );
}
