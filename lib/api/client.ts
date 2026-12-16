import process from "node:process";
import type { ApiDetail, ApiError, ApiList, Resource } from "./types";

export class ApiRequestError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}
function useFallback<T>(fallback: T, reason: string): T {
  console.warn(`[api] Usando dados de demonstração como fallback: ${reason}.`);
  return fallback;
}

function isNetworkFailure(error: unknown): boolean {
  return (
    error instanceof TypeError ||
    (error instanceof DOMException &&
      (error.name === "AbortError" || error.name === "TimeoutError"))
  );
}

export async function apiFetch<T>(path: string, fallback: T): Promise<T> {
  const base = process.env.NEWS_API_URL;
  if (!base) return useFallback(fallback, "NEWS_API_URL não configurada");

  let response: Response;
  try {
    const requestInit: RequestInit & { next: { revalidate: number } } = {
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 60 },
    };
    response = await fetch(`${base.replace(/\/$/, "")}/api/v1${path}`, requestInit);
  } catch (error) {
    if (!isNetworkFailure(error)) throw error;
    return useFallback(fallback, "falha de rede ou timeout");
  }

  if (response.status >= 500 && response.status < 600) {
    return useFallback(fallback, `API respondeu com status ${response.status}`);
  }
  if (!response.ok) {
    let payload: ApiError | undefined;
    try {
      payload = (await response.json()) as ApiError;
    } catch {}
    const error = payload?.error;
    const message =
      typeof error === "string"
        ? error
        : error
          ? [
              ...error.formErrors,
              ...Object.entries(error.fieldErrors).flatMap(
                ([field, messages]) =>
                  messages.map((message) => `${field}: ${message}`),
              ),
            ].join(" ") || "Não foi possível carregar este conteúdo."
          : "Não foi possível carregar este conteúdo.";
    throw new ApiRequestError(message, response.status);
  }
  return (await response.json()) as T;
}

export function listPath(resource: Resource, page = 1, qtd = 50): string {
  return `/${resource}/${page}/${qtd}`;
}
export type { ApiDetail, ApiList };
