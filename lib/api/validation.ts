import process from "node:process";
import type {
  ApiDetail,
  ApiList,
  CoreItem,
  Gallery,
  News,
  Picture,
  Podcast,
  Resource,
  Video,
} from "./types";

type ResourceItem<R extends Resource> = {
  news: News;
  videos: Video;
  podcasts: Podcast;
  galleries: Gallery;
}[R];

export class ApiPayloadValidationError extends Error {
  constructor() {
    super("API response did not match its contract");
    this.name = "ApiPayloadValidationError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isSafeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value);
}

function isValidDate(value: unknown): value is string {
  if (!isNonEmptyString(value) || !Number.isFinite(Date.parse(value))) {
    return false;
  }
  const dateParts = /^(\d{4})-(\d{2})-(\d{2})(?:T|$)/.exec(value);
  if (!dateParts) return true;

  const [, year, month, day] = dateParts.map(Number);
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function isHttpUrl(value: unknown): value is string {
  if (!isNonEmptyString(value)) return false;
  try {
    const url = new URL(value);
    return (
      (url.protocol === "http:" || url.protocol === "https:") &&
      url.hostname.length > 0 &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

function isImageSource(value: unknown): value is string {
  if (!isNonEmptyString(value)) return false;
  if (/^[a-z][a-z\d+.-]*:/i.test(value) || value.startsWith("//")) {
    return isHttpUrl(value);
  }
  return !/[\u0000-\u001f]/.test(value);
}

function isGalleryImageSource(value: unknown): value is string {
  if (!isImageSource(value)) return false;
  if (/^https?:\/\//i.test(value)) return true;
  if (value.startsWith("/")) return !value.startsWith("//");
  try {
    return new URL(process.env.NEWS_IMAGE_BASE_URL ?? "").protocol === "https:";
  } catch {
    return false;
  }
}

function isCoreItem(
  value: unknown,
): value is CoreItem & Record<string, unknown> {
  if (!isRecord(value)) return false;
  return (
    isSafeInteger(value.id) &&
    value.id > 0 &&
    isNonEmptyString(value.titulo) &&
    isNonEmptyString(value.texto) &&
    isImageSource(value.imagem) &&
    isValidDate(value.dataPublicacao) &&
    typeof value.tags === "string" &&
    isNonEmptyString(value.link) &&
    typeof value.ativo === "boolean"
  );
}

export function isNews(value: unknown): value is News {
  return (
    isCoreItem(value) &&
    isNonEmptyString(value.chapeu) &&
    isNonEmptyString(value.autor)
  );
}

export function isVideo(value: unknown): value is Video {
  return (
    isCoreItem(value) &&
    isHttpUrl(value.url) &&
    isNonEmptyString(value.duracao)
  );
}

export function isPodcast(value: unknown): value is Podcast {
  return (
    isCoreItem(value) &&
    isHttpUrl(value.url) &&
    isNonEmptyString(value.duracao)
  );
}

function isPicture(value: unknown): value is Picture {
  return (
    isRecord(value) &&
    isGalleryImageSource(value.thumb) &&
    isGalleryImageSource(value.thumbNail) &&
    isNonEmptyString(value.credito) &&
    isNonEmptyString(value.legenda)
  );
}

export function isGallery(value: unknown): value is Gallery {
  return (
    isCoreItem(value) &&
    Array.isArray(value.pictures) &&
    value.pictures.length > 0 &&
    value.pictures.every(isPicture)
  );
}

export function isResourceItem<R extends Resource>(
  value: unknown,
  resource: R,
): value is ResourceItem<R> {
  switch (resource) {
    case "news":
      return isNews(value);
    case "videos":
      return isVideo(value);
    case "podcasts":
      return isPodcast(value);
    case "galleries":
      return isGallery(value);
  }
  throw new ApiPayloadValidationError();
}

export function validateApiList<T>(
  value: unknown,
  isItem: (candidate: unknown) => candidate is T,
): ApiList<T> {
  if (!isRecord(value) || !isRecord(value.result)) {
    throw new ApiPayloadValidationError();
  }

  const { Qtd, Page, Total, Data } = value.result;
  if (
    !isSafeInteger(Qtd) ||
    Qtd <= 0 ||
    !isSafeInteger(Page) ||
    Page <= 0 ||
    !isSafeInteger(Total) ||
    Total < 0 ||
    !Array.isArray(Data)
  ) {
    throw new ApiPayloadValidationError();
  }

  let discarded = false;
  const validItems = Data.filter((item): item is T => {
    const valid = isItem(item);
    if (!valid) discarded = true;
    return valid;
  });
  if (discarded) {
    console.warn("[api] Itens inválidos descartados da lista.");
  }

  return { result: { Qtd, Page, Total, Data: validItems } };
}

export function validateApiDetail<T>(
  value: unknown,
  isItem: (candidate: unknown) => candidate is T,
): ApiDetail<T> {
  if (!isRecord(value)) {
    throw new ApiPayloadValidationError();
  }
  const result = value.result;
  if (!isItem(result)) throw new ApiPayloadValidationError();
  return { result };
}
