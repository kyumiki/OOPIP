import { render, screen } from "@testing-library/react";
import { latte } from "../test/helpers";
import { DrinkList } from "./DrinkList";

function renderList(canDelete: boolean) {
  render(
    <DrinkList
      blockedReason={null}
      pending={false}
      canDelete={() => canDelete}
      onOrder={vi.fn()}
      onUpdate={vi.fn()}
      onDelete={vi.fn()}
    >
      <DrinkList.Row drink={latte} />
    </DrinkList>,
  );
  return screen.getByRole("button", { name: "Удалить: Латте" });
}

it("не предлагает удалить напиток из открытого заказа", () => {
  expect(renderList(false)).toBeDisabled();
});

it("разрешает удалить напиток, которого нет в открытых заказах", () => {
  expect(renderList(true)).toBeEnabled();
});
