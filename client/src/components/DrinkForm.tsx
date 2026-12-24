import { useId, useState, type FormEvent } from "react";
import { useSubmit } from "../hooks/useSubmit";
import { emptyDraft, toNewDrink, validateDraft, type DrinkDraft } from "../rules";
import type { DrinkType, NewDrink } from "../types";
import { Field } from "./Field";

const TYPES: { value: DrinkType; label: string }[] = [
  { value: "coffee", label: "Кофе" },
  { value: "tea", label: "Чай" },
  { value: "cold", label: "Холодный напиток" },
];

export function DrinkForm({ onAdd }: { onAdd: (drink: NewDrink) => Promise<void> }) {
  const [draft, setDraft] = useState<DrinkDraft>(emptyDraft);
  const { errors, formError, submitting, submit } = useSubmit("name");
  const typeId = useId();

  function change(patch: Partial<DrinkDraft>) {
    setDraft((prev) => ({ ...prev, ...patch }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const saved = await submit(validateDraft(draft), () => onAdd(toNewDrink(draft)));
    if (saved) setDraft({ ...emptyDraft, type: draft.type });
  }

  return (
    <form className="panel" onSubmit={handleSubmit} aria-label="Новый напиток" noValidate>
      <h2>Новый напиток</h2>
      <div className="form-grid">
        <div className="field">
          <label htmlFor={typeId}>Тип</label>
          <select
            id={typeId}
            value={draft.type}
            onChange={(e) => {
              const selected = TYPES.find((t) => t.value === e.target.value);
              if (selected) change({ type: selected.value });
            }}
          >
            {TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          {errors.type && <p className="field-error">{errors.type}</p>}
        </div>
        <Field label="Название" value={draft.name} onChange={(name) => change({ name })} error={errors.name} />
        <Field
          label="Описание"
          value={draft.description}
          onChange={(description) => change({ description })}
          error={errors.description}
        />
        <Field label="Цена, BYN" value={draft.price} onChange={(price) => change({ price })} error={errors.price} numeric />
        <Field label="Объём, мл" value={draft.volume} onChange={(volume) => change({ volume })} error={errors.volume} numeric />
        <Field
          label="Порций"
          value={draft.totalPortions}
          onChange={(totalPortions) => change({ totalPortions })}
          error={errors.totalPortions}
          numeric
        />
        {draft.type === "coffee" && (
          <Field
            label="Сорт кофе"
            value={draft.coffeeType}
            onChange={(coffeeType) => change({ coffeeType })}
            error={errors.coffeeType}
          />
        )}
        {draft.type === "tea" && (
          <>
            <Field label="Сорт чая" value={draft.teaType} onChange={(teaType) => change({ teaType })} error={errors.teaType} />
            <Field
              label="Заваривать, мин"
              value={draft.brewingTime}
              onChange={(brewingTime) => change({ brewingTime })}
              error={errors.brewingTime}
              numeric
            />
          </>
        )}
        {draft.type === "cold" && (
          <label className="checkbox">
            <input
              type="checkbox"
              checked={draft.carbonated}
              onChange={(e) => change({ carbonated: e.target.checked })}
            />
            Газированный
          </label>
        )}
      </div>
      {formError && (
        <p className="field-error" role="alert">
          {formError}
        </p>
      )}
      <button className="btn" disabled={submitting}>
        {submitting ? "Сохранение..." : "Сохранить"}
      </button>
    </form>
  );
}
