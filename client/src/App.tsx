import { useEffect, useMemo, useState } from "react";
import { DrinkForm } from "./components/DrinkForm";
import { DrinkList } from "./components/DrinkList";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { GuestPicker } from "./components/GuestPicker";
import { OrderPanel } from "./components/OrderPanel";
import { SavedMenu } from "./components/SavedMenu";
import { ErrorState, Skeleton } from "./components/ScreenStates";
import { useFetch } from "./hooks/useFetch";
import { searchDrinks } from "./rules";
import { isInOpenOrder, store, unpaidPortions, useCoffeeShop, type State } from "./store/CoffeeShopStore";
import type { Policy } from "./types";

// Адрес /?source=file показывает меню из файла, без сервера.
const SAVED_MENU_URL = "/?source=file";

export default function App() {
  const fromFile = new URLSearchParams(location.search).get("source") === "file";
  return (
    <div className="app-container">
      <h1 className="page-title">Кофейня</h1>
      {fromFile ? <SavedMenu /> : <LiveShop />}
    </div>
  );
}

function LiveShop() {
  const state = useCoffeeShop();

  useEffect(() => {
    void store.load();
  }, []);

  if (state.loading) return <Skeleton rows={6} />;
  if (state.error)
    return (
      <>
        <ErrorState message={state.error} onRetry={() => void store.load()} />
        <p className="state">
          <a href={SAVED_MENU_URL}>Посмотреть сохранённое меню</a>
        </p>
      </>
    );
  return <Shop state={state} />;
}

function Shop({ state }: { state: State }) {
  const { data: policy } = useFetch<Policy>("/api/policy");
  const portionLimit = policy?.portionLimit ?? null;

  return (
    <>
      {state.notice && (
        <div className="notice" role="alert">
          <span>{state.notice}</span>
          <button className="link-btn" onClick={() => store.dismissNotice()}>
            Закрыть
          </button>
        </div>
      )}
      <div className="layout">
        <div className="main-column">
          <ErrorBoundary>
            <Menu state={state} portionLimit={portionLimit} />
          </ErrorBoundary>
          <ErrorBoundary>
            <DrinkForm onAdd={(drink) => store.createDrink(drink)} />
          </ErrorBoundary>
        </div>
        <aside className="side-column">
          <ErrorBoundary>
            <GuestPicker
              guests={state.guests}
              guestId={state.guestId}
              onSelect={(id) => store.selectGuest(id)}
              onCreate={(name) => store.createGuest(name)}
            />
          </ErrorBoundary>
          <ErrorBoundary>
            <OrderPanel state={state} portionLimit={portionLimit} />
          </ErrorBoundary>
        </aside>
      </div>
    </>
  );
}

function Menu({ state, portionLimit }: { state: State; portionLimit: number | null }) {
  const [search, setSearch] = useState("");
  const visible = useMemo(() => searchDrinks([...state.drinks], search), [state.drinks, search]);

  const limitReached = portionLimit !== null && unpaidPortions(state) >= portionLimit;
  const blockedReason = !state.guestId
    ? "Сначала добавьте гостя"
    : limitReached
      ? "Лимит порций"
      : null;

  return (
    <section aria-label="Меню">
      <input
        className="search"
        type="search"
        placeholder="Поиск по названию"
        aria-label="Поиск по названию"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <DrinkList
        blockedReason={blockedReason}
        pending={state.pending}
        canDelete={(id) => !isInOpenOrder(state, id)}
        onOrder={(id) => void store.addToOrder(id)}
        onUpdate={(id, patch) => store.updateDrink(id, patch)}
        onDelete={(id) => void store.deleteDrink(id)}
      >
        {visible.map((drink) => (
          <DrinkList.Row key={drink.id} drink={drink} />
        ))}
        {visible.length === 0 && (
          <DrinkList.Empty
            text={
              state.drinks.length === 0
                ? "Меню пусто. Добавьте первый напиток с помощью формы ниже."
                : "Ничего не найдено. Измените запрос."
            }
          />
        )}
      </DrinkList>
    </section>
  );
}
