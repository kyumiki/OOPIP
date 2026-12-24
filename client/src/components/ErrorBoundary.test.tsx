import { render, screen } from "@testing-library/react";
import { ErrorBoundary } from "./ErrorBoundary";

function Broken(): never {
  throw new Error("намеренная ошибка");
}

it("перехватывает ошибку рендера, остальная страница работает", () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  render(
    <>
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>
      <p>Меню на месте</p>
    </>,
  );
  expect(screen.getByRole("alert")).toHaveTextContent("Раздел не удалось отобразить");
  expect(screen.getByText("Меню на месте")).toBeInTheDocument();
  log.mockRestore();
});
