import { useId, useState, type FormEvent } from "react";
import { useSubmit } from "../hooks/useSubmit";
import type { FieldErrors } from "../rules";
import type { Guest } from "../types";
import { Field } from "./Field";

type Props = {
  guests: readonly Guest[];
  guestId: string | null;
  onSelect: (id: string) => void;
  onCreate: (name: string) => Promise<void>;
};

export function GuestPicker({ guests, guestId, onSelect, onCreate }: Props) {
  const [name, setName] = useState("");
  const { errors, formError, submitting, submit } = useSubmit("name");
  const selectId = useId();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found: FieldErrors = name.trim() ? {} : { name: "Укажите имя гостя" };
    if (await submit(found, () => onCreate(name.trim()))) setName("");
  }

  return (
    <section className="panel">
      <h2>Гость</h2>
      {guests.length > 0 && (
        <div className="field">
          <label htmlFor={selectId}>Кто заказывает</label>
          <select id={selectId} value={guestId ?? ""} onChange={(e) => onSelect(e.target.value)}>
            {guests.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
      )}
      <form className="inline-form" onSubmit={handleSubmit} aria-label="Новый гость" noValidate>
        <Field label="Новый гость" value={name} onChange={setName} error={errors.name ?? formError ?? undefined} />
        <button className="btn" disabled={submitting}>
          Добавить
        </button>
      </form>
    </section>
  );
}
