export type ErrorDetails = Record<string, string>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readDetails(value: unknown): ErrorDetails {
  if (!isRecord(value)) return {};
  const result: ErrorDetails = {};
  for (const [field, message] of Object.entries(value)) {
    if (typeof message === "string") result[field] = message;
  }
  return result;
}

const UNAVAILABLE = "Сервер недоступен, попробуйте позже";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: ErrorDetails;

  constructor(status: number, code: string, message: string, details: ErrorDetails = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }

  // Ответ не получен вовсе: сервер остановлен или нет сети.
  static network(): ApiError {
    return new ApiError(0, "NETWORK", UNAVAILABLE);
  }

  static async fromResponse(response: Response): Promise<ApiError> {
    // Тело может оказаться не JSON: так отвечает прокси при остановленном сервере.
    const body: unknown = await response.json().catch(() => null);
    const fields = isRecord(body) ? body : {};
    const fallback = response.status >= 500 ? UNAVAILABLE : `Ошибка запроса (${response.status})`;
    return new ApiError(
      response.status,
      typeof fields.code === "string" ? fields.code : "UNKNOWN",
      typeof fields.message === "string" ? fields.message : fallback,
      readDetails(fields.details),
    );
  }
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Неизвестная ошибка";
}
