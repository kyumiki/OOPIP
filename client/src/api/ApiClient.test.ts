import { jsonResponse, latte, stubFetch } from "../test/helpers";
import type { Drink } from "../types";
import { ApiClient } from "./ApiClient";

const api = new ApiClient("/");
afterEach(() => vi.unstubAllGlobals());

describe("ApiClient", () => {
  it("возвращает разобранный список", async () => {
    stubFetch({ "GET /api/drinks": () => jsonResponse([latte]) });
    expect(await api.get<Drink[]>("/api/drinks")).toEqual([latte]);
  });

  it("превращает ответ с ошибкой в ApiError с полями", async () => {
    const body = { code: "VALIDATION", message: "Укажите название", details: { name: "Укажите название" } };
    stubFetch({ "PATCH /api/drinks/d-1": () => jsonResponse(body, 400) });
    await expect(api.updateDrink("d-1", { name: "" })).rejects.toMatchObject({
      name: "ApiError",
      status: 400,
      code: "VALIDATION",
      details: { name: "Укажите название" },
    });
  });

  it("не ломается, если тело ошибки не JSON", async () => {
    stubFetch({ "GET /api/drinks": () => new Response("", { status: 500 }) });
    await expect(api.get("/api/drinks")).rejects.toMatchObject({
      status: 500,
      message: "Сервер недоступен, попробуйте позже",
    });
  });

  it("сообщает о недоступном сервере", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(api.get("/api/drinks")).rejects.toMatchObject({ code: "NETWORK" });
  });

  it("не читает тело ответа 204", async () => {
    stubFetch({ "DELETE /api/drinks/d-1": () => new Response(null, { status: 204 }) });
    await expect(api.deleteDrink("d-1")).resolves.toBeUndefined();
  });
});
