import { useFetch } from "../hooks/useFetch";
import { searchDrinks } from "../rules";
import type { Drink } from "../types";
import { DrinkCard } from "./DrinkCard";
import { EmptyState, ErrorState, Skeleton } from "./ScreenStates";

// Меню из статического файла public/items.json, который готовит сервер
// (app --demo --export). Только просмотр: заказы без сервера невозможны.
export function SavedMenu() {
  const { data, loading, error } = useFetch<Drink[]>("/items.json");

  if (loading) return <Skeleton rows={6} />;
  if (error) return <ErrorState message={error} onRetry={() => location.reload()} />;
  if (!data || data.length === 0) return <EmptyState text="Сохранённое меню пусто." />;

  return (
    <>
      <p className="hint state">
        Сохранённое меню, только просмотр. <a href="/">Перейти к заказам</a>
      </p>
      <ul className="menu-grid">
        {searchDrinks(data, "").map((drink) => (
          <li key={drink.id}>
            <DrinkCard drink={drink} />
          </li>
        ))}
      </ul>
    </>
  );
}
