import type { Drink, DrinkType, NewDrink } from "./types";

// Те же границы, что в server/include/coffee_shop/drink.h.
export const LIMITS = {
  maxPrice: 1000,
  maxVolume: 2000,
  maxPortions: 1000,
  maxBrewingTime: 60,
};

export type DrinkDraft = {
  type: DrinkType;
  name: string;
  description: string;
  // Числа хранятся текстом: пустое поле - это «не заполнено», а не ноль.
  price: string;
  volume: string;
  totalPortions: string;
  coffeeType: string;
  teaType: string;
  brewingTime: string;
  carbonated: boolean;
};

export type FieldErrors = Partial<Record<string, string>>;

export const emptyDraft: DrinkDraft = {
  type: "coffee",
  name: "",
  description: "",
  price: "",
  volume: "300",
  totalPortions: "10",
  coffeeType: "",
  teaType: "",
  brewingTime: "3",
  carbonated: false,
};

// Принимает и запятую: «5,50» - привычная запись цены.
export function parseNumber(text: string): number {
  const normalized = text.trim().replace(",", ".");
  return normalized === "" ? NaN : Number(normalized);
}

export function priceError(price: number): string | undefined {
  if (!(price > 0 && price <= LIMITS.maxPrice))
    return `Цена должна быть больше 0 и не больше ${LIMITS.maxPrice}`;
  if (Math.abs(price * 100 - Math.round(price * 100)) >= 1e-6)
    return "В цене не больше двух знаков после запятой";
  return undefined;
}

export function portionsError(portions: number): string | undefined {
  return isIntBetween(portions, 1, LIMITS.maxPortions)
    ? undefined
    : `Количество порций должно быть от 1 до ${LIMITS.maxPortions}`;
}

function isIntBetween(value: number, min: number, max: number): boolean {
  return Number.isInteger(value) && value >= min && value <= max;
}

export function validateDraft(draft: DrinkDraft): FieldErrors {
  const errors: FieldErrors = {};
  if (!draft.name.trim()) errors.name = "Укажите название";
  if (!draft.description.trim()) errors.description = "Укажите описание";

  const price = priceError(parseNumber(draft.price));
  if (price) errors.price = price;
  if (!isIntBetween(parseNumber(draft.volume), 1, LIMITS.maxVolume))
    errors.volume = `Объём должен быть от 1 до ${LIMITS.maxVolume} мл`;
  const portions = portionsError(parseNumber(draft.totalPortions));
  if (portions) errors.totalPortions = portions;

  if (draft.type === "coffee" && !draft.coffeeType.trim()) errors.coffeeType = "Укажите сорт кофе";
  if (draft.type === "tea") {
    if (!draft.teaType.trim()) errors.teaType = "Укажите сорт чая";
    if (!isIntBetween(parseNumber(draft.brewingTime), 1, LIMITS.maxBrewingTime))
      errors.brewingTime = `Время заваривания должно быть от 1 до ${LIMITS.maxBrewingTime} минут`;
  }
  return errors;
}

export function toNewDrink(draft: DrinkDraft): NewDrink {
  const common = {
    name: draft.name.trim(),
    description: draft.description.trim(),
    price: parseNumber(draft.price),
    volume: parseNumber(draft.volume),
    totalPortions: parseNumber(draft.totalPortions),
  };
  switch (draft.type) {
    case "coffee":
      return { ...common, type: "coffee", coffeeType: draft.coffeeType.trim() };
    case "tea":
      return {
        ...common,
        type: "tea",
        teaType: draft.teaType.trim(),
        brewingTime: parseNumber(draft.brewingTime),
      };
    case "cold":
      return { ...common, type: "cold", carbonated: draft.carbonated };
    default:
      return assertNever(draft.type);
  }
}

// Новый тип напитка не останется без обработки: TypeScript укажет на это место.
export function assertNever(value: never): never {
  throw new Error(`Необработанный тип: ${JSON.stringify(value)}`);
}

const collator = new Intl.Collator("ru");

// Порядок тот же, что у operator<=> на сервере: название, объём, id.
export function compareDrinks(a: Drink, b: Drink): number {
  return (
    collator.compare(a.name, b.name) || a.volume - b.volume || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  );
}

export function searchDrinks(drinks: Drink[], search: string): Drink[] {
  const query = search.trim().toLowerCase();
  return drinks.filter((d) => d.name.toLowerCase().includes(query)).sort(compareDrinks);
}

export function formatPrice(value: number): string {
  return `${value.toFixed(2)} BYN`;
}
