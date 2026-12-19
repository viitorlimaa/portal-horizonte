import process from "node:process";
import { z } from "zod";
import allowedImageHosts from "./allowed-image-hosts.json";
import allowedMediaHosts from "./allowed-media-hosts.json";
import type {
  ApiDetail,
  ApiList,
  AnyItem,
  Gallery,
  News,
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

function isValidDate(value: string): boolean {
  if (!Number.isFinite(Date.parse(value))) return false;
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

function getImageBase(): URL | null {
  const configured = process.env.NEWS_IMAGE_BASE_URL;
  if (!configured) return null;

  try {
    const url = new URL(configured);
    return url.protocol === "https:" && url.hostname ? url : null;
  } catch {
    return null;
  }
}

function isAllowedImageUrl(value: string): boolean {
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      !url.hostname ||
      url.username ||
      url.password
    ) {
      return false;
    }

    if (allowedImageHosts.includes(url.hostname) && !url.port) return true;

    const base = getImageBase();
    if (!base || url.hostname !== base.hostname || url.port !== base.port) {
      return false;
    }

    const basePath = base.pathname.replace(/\/+$/, "");
    return !basePath || url.pathname.startsWith(`${basePath}/`);
  } catch {
    return false;
  }
}

function isAllowedImageSource(value: string): boolean {
  if (/[\u0000-\u001f]/.test(value)) return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  if (/^[a-z][a-z\d+.-]*:/i.test(value) || value.startsWith("//")) {
    return isAllowedImageUrl(value);
  }

  const base = getImageBase();
  const configured = process.env.NEWS_IMAGE_BASE_URL;
  if (!base || !configured) return false;

  try {
    const url = new URL(
      `${configured.replace(/\/+$/, "")}/${value.replace(/^\/+/, "")}`,
    );
    return isAllowedImageUrl(url.href);
  } catch {
    return false;
  }
}

function isAllowedMediaUrl(
  value: string,
  resource: "videos" | "podcasts",
): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      allowedMediaHosts[resource].includes(url.hostname) &&
      !url.port &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

const nonEmptyStringSchema = z
  .string()
  .refine((value) => value.trim().length > 0);
const imageSourceSchema = nonEmptyStringSchema.refine(isAllowedImageSource);
const publicationDateSchema = nonEmptyStringSchema.refine(isValidDate);

const coreItemSchema = z
  .object({
    id: z.number().int().positive(),
    titulo: nonEmptyStringSchema,
    texto: nonEmptyStringSchema,
    imagem: imageSourceSchema,
    dataPublicacao: publicationDateSchema,
    tags: z.string(),
    link: nonEmptyStringSchema,
    ativo: z.boolean(),
  })
  .passthrough();

const newsSchema = coreItemSchema.extend({
  chapeu: nonEmptyStringSchema,
  autor: nonEmptyStringSchema,
});

const videoSchema = coreItemSchema.extend({
  url: z
    .string()
    .url()
    .refine((value) => isAllowedMediaUrl(value, "videos")),
  duracao: nonEmptyStringSchema,
});

const podcastSchema = coreItemSchema.extend({
  url: z
    .string()
    .url()
    .refine((value) => isAllowedMediaUrl(value, "podcasts")),
  duracao: nonEmptyStringSchema,
});

const pictureSchema = z
  .object({
    thumb: imageSourceSchema,
    thumbNail: imageSourceSchema,
    credito: nonEmptyStringSchema,
    legenda: nonEmptyStringSchema,
  })
  .passthrough();

const gallerySchema = coreItemSchema.extend({
  pictures: z.array(pictureSchema).min(1),
});

type ResourceSchemas = {
  [R in Resource]: z.ZodType<ResourceItem<R>>;
};

const resourceSchemas = {
  news: newsSchema,
  videos: videoSchema,
  podcasts: podcastSchema,
  galleries: gallerySchema,
} satisfies ResourceSchemas;

const apiListSchema = z
  .object({
    result: z
      .object({
        Qtd: z.number().int().positive(),
        Page: z.number().int().positive(),
        Total: z.number().int().nonnegative(),
        Data: z.array(z.unknown()),
      })
      .passthrough(),
  })
  .passthrough();

const apiDetailSchema = z.object({ result: z.unknown() }).passthrough();

export function validateApiList(
  value: unknown,
  resource: "news",
): ApiList<News>;
export function validateApiList(
  value: unknown,
  resource: "videos",
): ApiList<Video>;
export function validateApiList(
  value: unknown,
  resource: "podcasts",
): ApiList<Podcast>;
export function validateApiList(
  value: unknown,
  resource: "galleries",
): ApiList<Gallery>;
export function validateApiList<R extends Resource>(
  value: unknown,
  resource: R,
): ApiList<ResourceItem<R>>;
export function validateApiList(
  value: unknown,
  resource: Resource,
): ApiList<AnyItem> {
  const envelope = apiListSchema.parse(value);
  const schema = resourceSchemas[resource];
  const validItems: AnyItem[] = [];
  let discarded = false;

  for (const item of envelope.result.Data) {
    const parsed = schema.safeParse(item);
    if (parsed.success) {
      validItems.push(parsed.data);
    } else {
      discarded = true;
    }
  }

  if (discarded) {
    console.warn("[api] Itens inválidos descartados da lista.");
  }

  return {
    ...envelope,
    result: { ...envelope.result, Data: validItems },
  };
}

export function validateApiDetail(
  value: unknown,
  resource: "news",
): ApiDetail<News>;
export function validateApiDetail(
  value: unknown,
  resource: "videos",
): ApiDetail<Video>;
export function validateApiDetail(
  value: unknown,
  resource: "podcasts",
): ApiDetail<Podcast>;
export function validateApiDetail(
  value: unknown,
  resource: "galleries",
): ApiDetail<Gallery>;
export function validateApiDetail<R extends Resource>(
  value: unknown,
  resource: R,
): ApiDetail<ResourceItem<R>>;
export function validateApiDetail(
  value: unknown,
  resource: Resource,
): ApiDetail<AnyItem> {
  const envelope = apiDetailSchema.parse(value);
  return {
    ...envelope,
    result: resourceSchemas[resource].parse(envelope.result),
  };
}
