import { useEffect, useState } from "react";
import { api } from "../api/ApiClient";
import { errorMessage } from "../api/ApiError";

type FetchState<T> = { data: T | null; loading: boolean; error: string | null };

// Разовая загрузка данных, которые не меняются за время работы страницы.
// Изменяемые данные живут в CoffeeShopStore.
export function useFetch<T>(path: string): FetchState<T> {
  const [state, setState] = useState<FetchState<T>>({ data: null, loading: true, error: null });

  useEffect(() => {
    const controller = new AbortController();
    setState({ data: null, loading: true, error: null });

    api
      .get<T>(path, controller.signal)
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((e: unknown) => {
        if (controller.signal.aborted) return; // размонтирование, не ошибка
        setState({ data: null, loading: false, error: errorMessage(e) });
      });

    return () => controller.abort();
  }, [path]);

  return state;
}
