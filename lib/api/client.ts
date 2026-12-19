import process from "node:process";
import { ZodError } from "zod";
import type { ApiDetail, ApiList, Resource } from "./types";

export class ApiRequestError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}
function fallbackWithWarning<T>(fallback: T, reason: string): T {
  console.warn(`[api] Usando dados de demonstração como fallback: ${reason}.`);
  return fallback;
}

function unavailableError(reason: string, status = 503): ApiRequestError {
  console.warn(`[api] API indisponível: ${reason}.`);
  return new ApiRequestError(
    "O serviço está temporariamente indisponível. Tente novamente.",
    status,
  );
}

function invalidContractError(reason: string): ApiRequestError {
  console.warn(`[api] Contrato da API inválido: ${reason}.`);
  return new ApiRequestError(
    "O serviço está temporariamente indisponível. Tente novamente.",
    503,
  );
}

function isNetworkFailure(error: unknown): boolean {
  return (
    error instanceof TypeError ||
    (error instanceof DOMException &&
      (error.name === "AbortError" || error.name === "TimeoutError"))
  );
}

export async function apiFetch<T>(
  path: string,
  fallback: T,
  validate: (payload: unknown) => T,
): Promise<T> {
  const base = process.env.NEWS_API_URL;
  if (!base) {
    if (process.env.NODE_ENV === "production") {
      console.warn(
        "[api] NEWS_API_URL não configurada em produção; solicitação indisponível.",
      );
      throw new ApiRequestError(
        "O serviço está temporariamente indisponível. Tente novamente.",
        503,
      );
    }
    return fallbackWithWarning(fallback, "NEWS_API_URL não configurada");
  }

  let response: Response;
  try {
    const requestInit: RequestInit & { next: { revalidate: number } } = {
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 60 },
    };
    response = await fetch(
      `${base.replace(/\/$/, "")}/api/v1${path}`,
      requestInit,
    );
  } catch (error) {
    if (!isNetworkFailure(error)) throw error;
    throw unavailableError("falha de rede ou timeout");
  }

  if (response.status >= 500 && response.status < 600) {
    throw unavailableError(
      `resposta 5xx (${response.status})`,
      response.status,
    );
  }
  if (!response.ok) {
    const message =
      response.status === 404
        ? "Conteúdo não encontrado."
        : "Não foi possível carregar este conteúdo.";
    throw new ApiRequestError(message, response.status);
  }
  let payload: unknown;
  try {
    payload = await response.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw invalidContractError("JSON malformado");
    }
    if (isNetworkFailure(error)) {
      throw unavailableError("falha ao ler a resposta");
    }
    throw error;
  }

  try {
    return validate(payload);
  } catch (error) {
    if (error instanceof ZodError) {
      throw invalidContractError("estrutura de resposta inválida");
    }
    throw error;
  }
}

export function listPath(resource: Resource, page = 1, qtd = 50): string {
  return `/${resource}/${page}/${qtd}`;
}
export type { ApiDetail, ApiList };
