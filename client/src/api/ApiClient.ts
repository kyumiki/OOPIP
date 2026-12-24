import type { Drink, DrinkPatch, Guest, NewDrink, Order } from "../types";
import { ApiError } from "./ApiError";

// Единственное место, где вызывается fetch и известны адреса сервера.
export class ApiClient {
  readonly #baseUrl: string;

  constructor(baseUrl: string) {
    this.#baseUrl = baseUrl.replace(/\/$/, "");
  }

  async get<T>(path: string, signal?: AbortSignal): Promise<T> {
    return this.#json<T>("GET", path, undefined, signal);
  }

  createDrink(input: NewDrink): Promise<Drink> {
    return this.#json("POST", "/api/drinks", input);
  }
  updateDrink(id: string, patch: DrinkPatch): Promise<Drink> {
    return this.#json("PATCH", `/api/drinks/${id}`, patch);
  }
  async deleteDrink(id: string): Promise<void> {
    await this.#send("DELETE", `/api/drinks/${id}`);
  }

  createGuest(name: string): Promise<Guest> {
    return this.#json("POST", "/api/guests", { name });
  }

  createOrder(guestId: string, drinkId: string): Promise<Order> {
    return this.#json("POST", "/api/orders", { guestId, items: [{ drinkId, quantity: 1 }] });
  }
  changeOrder(orderId: string, drinkId: string, quantity: number): Promise<Order> {
    return this.#json("PATCH", `/api/orders/${orderId}`, { drinkId, quantity });
  }
  payOrder(orderId: string): Promise<Order> {
    return this.#json("POST", `/api/orders/${orderId}/pay`);
  }
  cancelOrder(orderId: string): Promise<Order> {
    return this.#json("POST", `/api/orders/${orderId}/cancel`);
  }

  async #json<T>(method: string, path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
    const response = await this.#send(method, path, body, signal);
    try {
      const data: T = await response.json();
      return data;
    } catch (error) {
      if (signal?.aborted) throw error;
      // Например, вместо отсутствующего файла Vite отдаёт HTML-страницу.
      throw new ApiError(response.status, "BAD_RESPONSE", `Не удалось прочитать данные: ${path}`);
    }
  }

  async #send(method: string, path: string, body?: unknown, signal?: AbortSignal): Promise<Response> {
    let response: Response;
    try {
      response = await fetch(`${this.#baseUrl}${path}`, {
        method,
        signal,
        headers: body === undefined ? undefined : { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch (error) {
      if (signal?.aborted) throw error; // отмена запроса, а не сбой сети
      throw ApiError.network();
    }
    if (!response.ok) throw await ApiError.fromResponse(response);
    return response;
  }
}

export const api = new ApiClient("/");
