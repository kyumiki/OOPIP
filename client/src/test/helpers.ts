import type { Drink, Guest, Order } from "../types";

export const latte: Drink = {
  id: "d-1",
  type: "coffee",
  name: "Латте",
  description: "Кофе с молоком",
  price: 6,
  volume: 400,
  totalPortions: 2,
  availablePortions: 2,
  coffeeType: "Арабика",
};

export const anna: Guest = { id: "g-1", name: "Анна" };

export const openOrder: Order = {
  id: "o-1",
  guestId: "g-1",
  guestName: "Анна",
  status: "open",
  items: [{ drinkId: "d-1", drinkName: "Латте", price: 6, quantity: 1, subtotal: 6 }],
  total: 6,
  createdAt: "2026-01-15T10:00:00Z",
  dueAt: "2026-01-15T10:15:00Z",
  closedAt: null,
  overdue: false,
};

export const jsonResponse = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status });

export type Routes = Record<string, () => Response | Promise<Response>>;

// Мок сети: ключ - «МЕТОД путь». Непредусмотренный запрос роняет тест.
export function stubFetch(routes: Routes) {
  const mock = vi.fn(async (url: string, init?: RequestInit) => {
    const key = `${init?.method ?? "GET"} ${url}`;
    const handler = routes[key];
    if (!handler) throw new Error(`Неожиданный запрос: ${key}`);
    return handler();
  });
  vi.stubGlobal("fetch", mock);
  return mock;
}
