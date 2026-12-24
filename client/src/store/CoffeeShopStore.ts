import { useSyncExternalStore } from "react";
import { api, type ApiClient } from "../api/ApiClient";
import { ApiError, errorMessage } from "../api/ApiError";
import type { Drink, DrinkPatch, Guest, NewDrink, Order } from "../types";

export type State = {
  readonly drinks: readonly Drink[];
  readonly guests: readonly Guest[];
  readonly orders: readonly Order[];
  readonly guestId: string | null; // выбранный гость
  readonly loading: boolean;
  readonly error: string | null; // не удалось загрузить данные
  readonly pending: boolean; // выполняется действие
  readonly notice: string | null; // почему действие отклонено
};
type Listener = () => void;

// Состояние приватное: снаружи виден только снимок, а изменить данные можно
// лишь методами. Состояние заменяется целиком, иначе React не увидит изменений.
export class CoffeeShopStore {
  readonly #client: ApiClient;
  readonly #listeners = new Set<Listener>();
  #state: State = {
    drinks: [],
    guests: [],
    orders: [],
    guestId: null,
    loading: true,
    error: null,
    pending: false,
    notice: null,
  };

  constructor(client: ApiClient) {
    this.#client = client;
  }

  subscribe = (listener: Listener): (() => void) => {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  };

  getSnapshot = (): State => this.#state;

  // Загрузка экрана целиком: при ошибке показывается кнопка «Повторить».
  async load(): Promise<void> {
    this.#set({ loading: true, error: null, notice: null });
    try {
      await this.#refresh();
      this.#set({ loading: false });
    } catch (e) {
      this.#set({ loading: false, error: errorMessage(e) });
    }
  }

  selectGuest(guestId: string): void {
    this.#set({ guestId, notice: null });
  }

  dismissNotice(): void {
    this.#set({ notice: null });
  }

  // --- Формы: ошибка пробрасывается, чтобы форма показала её у нужного поля ---

  async createDrink(input: NewDrink): Promise<void> {
    const drink = await this.#client.createDrink(input);
    this.#set({ drinks: [...this.#state.drinks, drink] });
  }

  async updateDrink(id: string, patch: DrinkPatch): Promise<void> {
    const updated = await this.#client.updateDrink(id, patch);
    this.#set({ drinks: this.#state.drinks.map((d) => (d.id === id ? updated : d)) });
  }

  async createGuest(name: string): Promise<void> {
    const guest = await this.#client.createGuest(name);
    this.#set({ guests: [...this.#state.guests, guest], guestId: guest.id });
  }

  // --- Кнопки: причина отказа показывается уведомлением ---

  deleteDrink(id: string): Promise<void> {
    return this.#act(() => this.#client.deleteDrink(id));
  }

  // Первая порция создаёт заказ гостя, следующие добавляются в открытый.
  addToOrder(drinkId: string): Promise<void> {
    return this.#act(async () => {
      const { guestId } = this.#state;
      if (!guestId) return;
      const order = openOrderOf(this.#state, guestId);
      if (!order) {
        await this.#client.createOrder(guestId, drinkId);
        return;
      }
      const quantity = order.items.find((i) => i.drinkId === drinkId)?.quantity ?? 0;
      await this.#client.changeOrder(order.id, drinkId, quantity + 1);
    });
  }

  setQuantity(orderId: string, drinkId: string, quantity: number): Promise<void> {
    return this.#act(() => this.#client.changeOrder(orderId, drinkId, quantity));
  }
  payOrder(orderId: string): Promise<void> {
    return this.#act(() => this.#client.payOrder(orderId));
  }
  cancelOrder(orderId: string): Promise<void> {
    return this.#act(() => this.#client.cancelOrder(orderId));
  }

  // Выполняет действие и перечитывает данные. Пока оно идёт, повторный клик
  // игнорируется. После отказа данные тоже обновляются: 404 и 409 означают,
  // что на экране устаревшее состояние.
  async #act(action: () => Promise<unknown>): Promise<void> {
    if (this.#state.pending) return;
    this.#set({ pending: true, notice: null });
    let notice: string | null = null;
    try {
      await action();
    } catch (e) {
      notice = noticeFor(e);
    }
    try {
      await this.#refresh();
    } catch (e) {
      notice ??= noticeFor(e);
    }
    this.#set({ pending: false, notice });
  }

  async #refresh(): Promise<void> {
    const [drinks, guests, orders] = await Promise.all([
      this.#client.get<Drink[]>("/api/drinks"),
      this.#client.get<Guest[]>("/api/guests"),
      this.#client.get<Order[]>("/api/orders"),
    ]);
    const { guestId } = this.#state;
    const selected = guests.some((g) => g.id === guestId) ? guestId : (guests[0]?.id ?? null);
    this.#set({ drinks, guests, orders, guestId: selected });
  }

  #set(patch: Partial<State>): void {
    this.#state = { ...this.#state, ...patch };
    this.#listeners.forEach((listener) => listener());
  }
}

// Четыре разные реакции: 400, 404, 409 и всё остальное.
export function noticeFor(error: unknown): string {
  if (!(error instanceof ApiError)) return errorMessage(error);
  if (error.status === 400) return `Проверьте данные: ${error.message}`;
  if (error.status === 404) return `${error.message}. Список обновлён`;
  if (error.status === 409) return error.message;
  return "Сервер недоступен, попробуйте позже";
}

export function openOrderOf(state: State, guestId: string | null): Order | undefined {
  return state.orders.find((o) => o.guestId === guestId && o.status === "open");
}

// Напиток из открытого заказа любого гостя сервер удалить не даст.
export function isInOpenOrder(state: State, drinkId: string): boolean {
  return state.orders.some((o) => o.status === "open" && o.items.some((i) => i.drinkId === drinkId));
}

// Сколько неоплаченных порций уже есть у выбранного гостя.
export function unpaidPortions(state: State): number {
  return state.orders
    .filter((o) => o.guestId === state.guestId && o.status === "open")
    .flatMap((o) => o.items)
    .reduce((sum, item) => sum + item.quantity, 0);
}

export const store = new CoffeeShopStore(api);

export function useCoffeeShop(): State {
  return useSyncExternalStore(store.subscribe, store.getSnapshot);
}
