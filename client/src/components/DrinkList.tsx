import { createContext, useContext, useState, type ReactNode } from "react";
import type { Drink, DrinkPatch } from "../types";
import { DrinkCard } from "./DrinkCard";
import { DrinkEditor } from "./DrinkEditor";
import { EmptyState } from "./ScreenStates";

type ListContextValue = {
  // Почему заказать нельзя (лимит, не выбран гость); null - можно.
  blockedReason: string | null;
  pending: boolean;
  canDelete: (id: string) => boolean;
  onOrder: (id: string) => void;
  onUpdate: (id: string, patch: DrinkPatch) => Promise<void>;
  onDelete: (id: string) => void;
};

const ListContext = createContext<ListContextValue | null>(null);

function useList(): ListContextValue {
  const value = useContext(ListContext);
  if (!value) throw new Error("DrinkList.Row используется вне DrinkList");
  return value;
}

function DrinkListRoot({ children, ...value }: ListContextValue & { children: ReactNode }) {
  return (
    <ListContext.Provider value={value}>
      <ul className="menu-grid">{children}</ul>
    </ListContext.Provider>
  );
}

function Row({ drink }: { drink: Drink }) {
  const { blockedReason, pending, canDelete, onOrder, onUpdate, onDelete } = useList();
  const [editing, setEditing] = useState(false);
  const deletable = canDelete(drink.id);
  const reason = drink.availablePortions === 0 ? "Нет в наличии" : blockedReason;

  if (editing) {
    return (
      <li>
        <DrinkEditor
          drink={drink}
          onSave={(patch) => onUpdate(drink.id, patch)}
          onClose={() => setEditing(false)}
        />
      </li>
    );
  }
  return (
    <li>
      <DrinkCard drink={drink}>
        <button
          className="btn wide"
          disabled={reason !== null || pending}
          onClick={() => onOrder(drink.id)}
        >
          {reason ?? "В заказ"}
        </button>
        <div className="card-actions">
          <button
            className="link-btn"
            aria-label={`Изменить: ${drink.name}`}
            onClick={() => setEditing(true)}
          >
            Изменить
          </button>
          <button
            className="link-btn danger"
            aria-label={`Удалить: ${drink.name}`}
            disabled={pending || !deletable}
            title={deletable ? undefined : "Напиток есть в открытом заказе"}
            onClick={() => {
              if (window.confirm(`Удалить «${drink.name}» из меню?`)) onDelete(drink.id);
            }}
          >
            Удалить
          </button>
        </div>
      </DrinkCard>
    </li>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <li className="menu-empty">
      <EmptyState text={text} />
    </li>
  );
}

export const DrinkList = Object.assign(DrinkListRoot, { Row, Empty });
