import { useState, type FormEvent } from "react";
import { useSubmit } from "../hooks/useSubmit";
import { parseNumber, portionsError, priceError, type FieldErrors } from "../rules";
import type { Drink, DrinkPatch } from "../types";
import { Field } from "./Field";

type Props = {
  drink: Drink;
  onSave: (patch: DrinkPatch) => Promise<void>;
  onClose: () => void;
};

export function DrinkEditor({ drink, onSave, onClose }: Props) {
  const [name, setName] = useState(drink.name);
  const [price, setPrice] = useState(drink.price.toFixed(2));
  const [portions, setPortions] = useState(String(drink.totalPortions));
  const { errors, formError, submitting, submit } = useSubmit();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = {
      name: name.trim(),
      price: parseNumber(price),
      totalPortions: parseNumber(portions),
    };

    const found: FieldErrors = {};
    if (!next.name) found.name = "Укажите название";
    const badPrice = priceError(next.price);
    if (badPrice) found.price = badPrice;
    const badPortions = portionsError(next.totalPortions);
    if (badPortions) found.totalPortions = badPortions;

    if (await submit(found, () => onSave(next))) onClose();
  }

  return (
    <form
      className="drink-card"
      onSubmit={handleSubmit}
      aria-label={`Изменить «${drink.name}»`}
      noValidate
    >
      <Field label="Название" value={name} onChange={setName} error={errors.name} />
      <Field label="Цена, BYN" value={price} onChange={setPrice} error={errors.price} numeric />
      <Field
        label="Всего порций (с проданными)"
        value={portions}
        onChange={setPortions}
        error={errors.totalPortions}
        numeric
      />
      {formError && (
        <p className="field-error" role="alert">
          {formError}
        </p>
      )}
      <button className="btn wide" disabled={submitting}>
        {submitting ? "Сохранение..." : "Сохранить"}
      </button>
      <button type="button" className="link-btn" onClick={onClose}>
        Отмена
      </button>
    </form>
  );
}
