import { ApiClient } from "../api/ApiClient";
import { ApiError } from "../api/ApiError";
import { anna, jsonResponse, latte, openOrder, stubFetch, type Routes } from "../test/helpers";
import type { Order } from "../types";
import { CoffeeShopStore, isInOpenOrder, noticeFor, unpaidPortions } from "./CoffeeShopStore";

afterEach(() => vi.unstubAllGlobals());

async function loadedStore(orders: Order[], extra: Routes = {}) {
  const mock = stubFetch({
    "GET /api/drinks": () => jsonResponse([latte]),
    "GET /api/guests": () => jsonResponse([anna]),
    "GET /api/orders": () => jsonResponse(orders),
    ...extra,
  });
  const store = new CoffeeShopStore(new ApiClient("/"));
  await store.load();
  mock.mockClear();
  return { store, mock };
}

const sent = (mock: ReturnType<typeof stubFetch>, method: string) =>
  mock.mock.calls.filter(([, init]) => init?.method === method);

describe("CoffeeShopStore", () => {
  it("загружает данные, выбирает гостя и уведомляет подписчиков", async () => {
    const { store } = await loadedStore([openOrder]);
    expect(store.getSnapshot()).toMatchObject({ loading: false, error: null, guestId: "g-1" });
    expect(unpaidPortions(store.getSnapshot())).toBe(1);
    expect(isInOpenOrder(store.getSnapshot(), "d-1")).toBe(true);
    expect(isInOpenOrder(store.getSnapshot(), "d-2")).toBe(false);

    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.selectGuest("g-1");
    unsubscribe();
    store.selectGuest("g-1");
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("оплаченный заказ не мешает удалить напиток и не занимает лимит", async () => {
    const { store } = await loadedStore([{ ...openOrder, status: "paid" }]);
    expect(isInOpenOrder(store.getSnapshot(), "d-1")).toBe(false);
    expect(unpaidPortions(store.getSnapshot())).toBe(0);
  });

  it("возвращает один и тот же снимок, пока состояние не изменилось", async () => {
    const { store } = await loadedStore([]);
    expect(store.getSnapshot()).toBe(store.getSnapshot());
  });

  it("при недоступном сервере сохраняет текст ошибки", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    const store = new CoffeeShopStore(new ApiClient("/"));
    await store.load();
    expect(store.getSnapshot()).toMatchObject({
      loading: false,
      error: "Сервер недоступен, попробуйте позже",
    });
  });

  it("первая порция создаёт заказ, следующая меняет открытый", async () => {
    const first = await loadedStore([], { "POST /api/orders": () => jsonResponse(openOrder, 201) });
    await first.store.addToOrder("d-1");
    expect(sent(first.mock, "POST")).toHaveLength(1);

    const next = await loadedStore([openOrder], {
      "PATCH /api/orders/o-1": () => jsonResponse(openOrder),
    });
    await next.store.addToOrder("d-1");
    expect(sent(next.mock, "PATCH")[0]?.[1]?.body).toBe('{"drinkId":"d-1","quantity":2}');
  });

  it("двойной клик отправляет один запрос", async () => {
    const { store, mock } = await loadedStore([], {
      "POST /api/orders": () => jsonResponse(openOrder, 201),
    });
    await Promise.all([store.addToOrder("d-1"), store.addToOrder("d-1")]);
    expect(sent(mock, "POST")).toHaveLength(1);
    expect(store.getSnapshot().pending).toBe(false);
  });

  it("при 409 показывает причину и перечитывает данные", async () => {
    const body = { code: "CONFLICT", message: "«Латте» закончился", details: {} };
    const { store, mock } = await loadedStore([], {
      "POST /api/orders": () => jsonResponse(body, 409),
    });
    await store.addToOrder("d-1");
    expect(store.getSnapshot().notice).toBe("«Латте» закончился");
    expect(sent(mock, "GET")).toHaveLength(3);
  });
});

it("различает 400, 404, 409 и 500", () => {
  const messages = [400, 404, 409, 500].map((s) => noticeFor(new ApiError(s, "X", "Текст")));
  expect(new Set(messages).size).toBe(4);
});
