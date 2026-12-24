import { useState } from "react";
import { ApiError } from "../api/ApiError";
import type { FieldErrors } from "../rules";
import { noticeFor } from "../store/CoffeeShopStore";

// Общая логика отправки форм: блокировка кнопки и раскладка ошибок сервера.
// conflictField - поле, рядом с которым показывается конфликт (409).
export function useSubmit(conflictField?: string) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Возвращает true, если данные сохранены.
  async function submit(found: FieldErrors, send: () => Promise<void>): Promise<boolean> {
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length > 0) return false;

    setSubmitting(true);
    try {
      await send();
      return true;
    } catch (e) {
      if (e instanceof ApiError && e.status === 400 && Object.keys(e.details).length > 0)
        setErrors(e.details);
      else if (e instanceof ApiError && e.status === 409 && conflictField)
        setErrors({ [conflictField]: e.message });
      else setFormError(noticeFor(e));
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  return { errors, formError, submitting, submit };
}
