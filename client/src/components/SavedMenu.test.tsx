import { render, screen } from "@testing-library/react";
import { jsonResponse, latte, stubFetch } from "../test/helpers";
import { SavedMenu } from "./SavedMenu";

afterEach(() => vi.unstubAllGlobals());

describe("SavedMenu", () => {
  it("показывает загрузку, затем напитки из файла", async () => {
    stubFetch({ "GET /items.json": () => jsonResponse([latte]) });
    render(<SavedMenu />);
    expect(screen.getByText("Загрузка...")).toBeInTheDocument();
    expect(await screen.findByText("Латте")).toBeInTheDocument();
  });

  it("показывает ошибку, если файла нет и пришла HTML-страница", async () => {
    stubFetch({ "GET /items.json": () => new Response("<!doctype html>") });
    render(<SavedMenu />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Не удалось прочитать данные: /items.json");
  });

  it("показывает пустое состояние", async () => {
    stubFetch({ "GET /items.json": () => jsonResponse([]) });
    render(<SavedMenu />);
    expect(await screen.findByText("Сохранённое меню пусто.")).toBeInTheDocument();
  });
});
