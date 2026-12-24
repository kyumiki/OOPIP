import { assertNever } from "../rules";
import type { Drink } from "../types";

// Единственный компонент, который различает типы напитков.
export function DrinkDetails({ drink }: { drink: Drink }) {
  switch (drink.type) {
    case "coffee":
      return <p className="drink-kind">Кофе · {drink.coffeeType}</p>;
    case "tea":
      return (
        <p className="drink-kind">
          Чай · {drink.teaType} · заваривать {drink.brewingTime} мин
        </p>
      );
    case "cold":
      return (
        <p className="drink-kind">
          Холодный · {drink.carbonated ? "газированный" : "негазированный"}
        </p>
      );
    default:
      return assertNever(drink);
  }
}
