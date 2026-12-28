import type { AnyItem, CoreItem } from "./types";
export function normalizeTags(tags: string): string[] {
  return tags
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}
export function normalizeVideoUrl(value: string): string {
  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();
    let videoId: string | null = null;

    if (hostname === "youtube.com" || hostname === "www.youtube.com") {
      if (url.pathname === "/watch") {
        videoId = url.searchParams.get("v");
      } else if (
        url.pathname !== "/embed" &&
        !url.pathname.startsWith("/embed/")
      ) {
        const match = /^\/(?:shorts|live)\/([^/]+)/.exec(url.pathname);
        videoId = match?.[1] ?? null;
      }
    } else if (hostname === "youtu.be") {
      videoId = url.pathname.split("/").filter(Boolean)[0] ?? null;
      url.hostname = "youtube.com";
    }

    if (!videoId) return url.toString();

    url.pathname = `/embed/${encodeURIComponent(videoId)}`;
    url.searchParams.delete("v");
    return url.toString();
  } catch {
    return value;
  }
}
export function normalizeSpotifyEmbedUrl(value: string): string | null {
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      url.hostname.toLowerCase() !== "open.spotify.com"
    ) {
      return null;
    }

    if (url.pathname.startsWith("/embed/")) return url.toString();
    if (
      !/^\/(?:episode|show|track|album|playlist|artist)\/[^/]+\/?$/.test(
        url.pathname,
      )
    ) {
      return null;
    }

    url.pathname = `/embed${url.pathname.replace(/\/+$/, "")}`;
    return url.toString();
  } catch {
    return null;
  }
}
export function activeSorted<T extends CoreItem>(items: T[]): T[] {
  return items
    .filter((item) => item.ativo !== false)
    .sort(
      (a, b) => Date.parse(b.dataPublicacao) - Date.parse(a.dataPublicacao),
    );
}
export function normalizeDuration(value: string): string {
  const parts = value.split(":").map(Number);
  if (parts.some(Number.isNaN)) return value;
  const seconds = parts.pop() ?? 0;
  const minutesPart = parts.pop() ?? 0;
  const hours = parts.pop() ?? 0;
  const minutes = minutesPart + (hours ? hours * 60 : 0);
  return (
    [
      hours ? `${hours} h` : "",
      minutes ? `${minutesPart} min` : "",
      seconds ? `${seconds} s` : "",
    ]
      .filter(Boolean)
      .join(" ") || "0 s"
  );
}
export function searchable(item: AnyItem, query: string): boolean {
  const q = query.toLocaleLowerCase("pt-BR");
  return `${item.titulo} ${item.texto} ${item.tags}`
    .toLocaleLowerCase("pt-BR")
    .includes(q);
}
