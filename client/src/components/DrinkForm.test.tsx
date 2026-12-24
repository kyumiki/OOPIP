import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApiError } from "../api/ApiError";
import type { NewDrink } from "../types";
import { DrinkForm } from "./DrinkForm";

const save = () => screen.getByRole("button", { name: /сохран/i });

async function fill(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Название"), "Раф");
  await user.type(screen.getByLabelText("Описание"), "Со сливками");
  await user.type(screen.getByLabelText("Цена, BYN"), "7,5");
  await user.type(screen.getByLabelText("Сорт кофе"), "Арабика");
}

describe("DrinkForm", () => {
  it("не отправляет пустую форму и показывает ошибки под полями", async () => {
    const user = userEvent.setup();
    const add = vi.fn();
    render(<DrinkForm onAdd={add} />);
    await user.click(save());
    expect(screen.getByLabelText("Название")).toHaveAccessibleDescription("Укажите название");
    expect(screen.getByLabelText("Сорт кофе")).toHaveAccessibleDescription("Укажите сорт кофе");
    expect(add).not.toHaveBeenCalled();
  });

  it("отправляет данные, блокирует кнопку и очищает поля", async () => {
    const user = userEvent.setup();
    let finish = () => {};
    const add = vi.fn<(drink: NewDrink) => Promise<void>>(() => new Promise((resolve) => (finish = resolve)));
    render(<DrinkForm onAdd={add} />);
    await fill(user);
    await user.click(save());
    expect(save()).toBeDisabled();
    expect(add).toHaveBeenCalledWith({
      type: "coffee",
      name: "Раф",
      description: "Со сливками",
      price: 7.5,
      volume: 300,
      totalPortions: 10,
      coffeeType: "Арабика",
    });
    finish();
    await vi.waitFor(() => expect(screen.getByLabelText("Название")).toHaveValue(""));
  });

  it("показывает 409 у названия, а 400 - у полей из ответа", async () => {
    const user = userEvent.setup();
    const add = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(409, "CONFLICT", "Напиток «Раф» уже есть в меню"))
      .mockRejectedValueOnce(new ApiError(400, "VALIDATION", "Ошибка", { price: "Плохая цена" }));
    render(<DrinkForm onAdd={add} />);
    await fill(user);
    await user.click(save());
    expect(screen.getByLabelText("Название")).toHaveAccessibleDescription("Напиток «Раф» уже есть в меню");
    expect(screen.getByLabelText("Название")).toHaveValue("Раф");
    await user.click(save());
    expect(screen.getByLabelText("Цена, BYN")).toHaveAccessibleDescription("Плохая цена");
  });
});
