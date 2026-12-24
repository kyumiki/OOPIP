// Типы повторяют контракт docs/contract.md.

type DrinkBase = {
  id: string;
  name: string;
  description: string;
  price: number;
  volume: number;
  totalPortions: number;
  availablePortions: number;
};

type CoffeeFields = { type: "coffee"; coffeeType: string };
type TeaFields = { type: "tea"; teaType: string; brewingTime: number };
type ColdFields = { type: "cold"; carbonated: boolean };
type TypeFields = CoffeeFields | TeaFields | ColdFields;

// Размеченное объединение: вариант определяется полем type.
export type Drink = DrinkBase & TypeFields;
export type DrinkType = Drink["type"];

// То, что отправляет форма: идентификатор и остаток назначает сервер.
export type NewDrink = Omit<DrinkBase, "id" | "availablePortions"> & TypeFields;
export type DrinkPatch = Partial<Pick<DrinkBase, "name" | "price" | "totalPortions">>;

export type Guest = { id: string; name: string };

export type OrderItem = {
  drinkId: string;
  drinkName: string;
  price: number;
  quantity: number;
  subtotal: number;
};

export type Order = {
  id: string;
  guestId: string;
  guestName: string;
  status: "open" | "paid" | "cancelled";
  items: OrderItem[];
  total: number;
  createdAt: string;
  dueAt: string;
  closedAt: string | null;
  overdue: boolean;
};

export type Policy = { name: string; portionLimit: number };
