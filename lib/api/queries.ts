import { apiFetch, listPath, ApiRequestError } from "./client";
import { mockNews, mockVideos, mockPodcasts, mockGalleries } from "./mock-data";
import { activeSorted, searchable } from "./normalize";
import { validateApiDetail, validateApiList } from "./validation";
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
type ListedPage<T> = ApiList<T> & { visibleCount: number };
const mocks: { [R in Resource]: ApiList<ResourceItem<R>> } = {
  news: mockNews,
  videos: mockVideos,
  podcasts: mockPodcasts,
  galleries: mockGalleries,
};
function resolveImage(source: string): string {
  if (/^https?:\/\//i.test(source)) return source;
  const configured = process.env.NEWS_IMAGE_BASE_URL;
  if (!configured) return source;
  try {
    const base = new URL(configured);
    if (base.protocol !== "https:") return source;
    return `${configured.replace(/\/$/, "")}/${source.replace(/^\/+/, "")}`;
  } catch {
    return source;
  }
}
function withResolvedImages<T extends AnyItem>(item: T): T {
  const resolved = { ...item, imagem: resolveImage(item.imagem) };
  return (
    "pictures" in item
      ? {
          ...resolved,
          pictures: item.pictures.map((picture) => ({
            ...picture,
            thumb: resolveImage(picture.thumb),
            thumbNail: resolveImage(picture.thumbNail),
          })),
        }
      : resolved
  ) as T;
}
export async function getList<R extends Resource>(
  resource: R,
  page = 1,
  qtd = 50,
): Promise<ListedPage<ResourceItem<R>>> {
  const validate = (value: unknown) => validateApiList(value, resource);
  const data = await apiFetch(
    listPath(resource, page, qtd),
    mocks[resource],
    validate,
  );
  const visibleData = activeSorted(data.result.Data).map(withResolvedImages);
  return {
    ...data,
    visibleCount: visibleData.length,
    result: {
      ...data.result,
      Data: visibleData,
    },
  };
}
export const getNews = (page = 1, qtd = 50) => getList("news", page, qtd);
export const getVideos = (page = 1, qtd = 50) => getList("videos", page, qtd);
export const getPodcasts = (page = 1, qtd = 50) =>
  getList("podcasts", page, qtd);
export const getGalleries = (page = 1, qtd = 50) =>
  getList("galleries", page, qtd);
export async function getDetail<R extends Resource>(
  resource: R,
  id: number,
): Promise<ResourceItem<R> | null> {
  const fallbackItem = mocks[resource].result.Data.find(
    (item) => item.id === id,
  );
  const fallback = fallbackItem ? { result: fallbackItem } : null;
  const validate = (value: unknown) => validateApiDetail(value, resource);

  try {
    const result = await apiFetch<ApiDetail<ResourceItem<R>> | null>(
      `/${resource}/${id}`,
      fallback,
      validate,
    );
    const item = result?.result;
    return item && item.ativo !== false ? withResolvedImages(item) : null;
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) return null;
    throw error;
  }
}
export const getNewsById = (id: number) => getDetail("news", id);
export const getVideoById = (id: number) => getDetail("videos", id);
export const getPodcastById = (id: number) => getDetail("podcasts", id);
export const getGalleryById = (id: number) => getDetail("galleries", id);
export async function getAllItems(): Promise<AnyItem[]> {
  const lists = await Promise.all([
    getNews(1, 100),
    getVideos(1, 100),
    getPodcasts(1, 100),
    getGalleries(1, 100),
  ]);
  return [
    ...lists[0].result.Data,
    ...lists[1].result.Data,
    ...lists[2].result.Data,
    ...lists[3].result.Data,
  ];
}
// A API não oferece busca, categorias ou tags: filtramos em memória sobre até 100 itens por recurso.
export async function searchItems(
  query: string,
): Promise<Record<Resource, AnyItem[]>> {
  const [news, videos, podcasts, galleries] = await Promise.all([
    getNews(1, 100),
    getVideos(1, 100),
    getPodcasts(1, 100),
    getGalleries(1, 100),
  ]);
  return {
    news: news.result.Data.filter((i) => searchable(i, query)),
    videos: videos.result.Data.filter((i) => searchable(i, query)),
    podcasts: podcasts.result.Data.filter((i) => searchable(i, query)),
    galleries: galleries.result.Data.filter((i) => searchable(i, query)),
  };
}
export async function getTaggedItems(
  tag: string,
): Promise<Record<Resource, AnyItem[]>> {
  const [news, videos, podcasts, galleries] = await Promise.all([
    getNews(1, 100),
    getVideos(1, 100),
    getPodcasts(1, 100),
    getGalleries(1, 100),
  ]);
  const normalizedTag = tag.toLocaleLowerCase("pt-BR");
  const matches = (items: AnyItem[]) =>
    items.filter((item) =>
      item.tags
        .split(",")
        .some(
          (value) => value.trim().toLocaleLowerCase("pt-BR") === normalizedTag,
        ),
    );
  return {
    news: matches(news.result.Data),
    videos: matches(videos.result.Data),
    podcasts: matches(podcasts.result.Data),
    galleries: matches(galleries.result.Data),
  };
}
