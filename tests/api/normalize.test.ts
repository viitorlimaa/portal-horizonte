import { describe, expect, it } from "vitest";
import {
  activeSorted,
  normalizeDuration,
  normalizeSpotifyEmbedUrl,
  normalizeTags,
  normalizeVideoUrl,
} from "../../lib/api/normalize";
import type { CoreItem } from "../../lib/api/types";

describe("normalizeTags", () => {
  it("trims tags and removes empty entries", () => {
    expect(normalizeTags(" cultura, música ,, cidade ")).toEqual([
      "cultura",
      "música",
      "cidade",
    ]);
  });
});

describe("normalizeDuration", () => {
  it.each([
    ["01:02:03", "1 h 2 min 3 s"],
    ["02:03", "2 min 3 s"],
    ["invalid", "invalid"],
  ])("normalizes %s", (value, expected) => {
    expect(normalizeDuration(value)).toBe(expected);
  });
});

describe("normalizeVideoUrl", () => {
  it.each([
    [
      "https://youtube.com/watch?v=video-id",
      "https://youtube.com/embed/video-id",
    ],
    [
      "https://youtu.be/video-id?t=30",
      "https://youtube.com/embed/video-id?t=30",
    ],
    [
      "https://www.youtube.com/shorts/video-id",
      "https://www.youtube.com/embed/video-id",
    ],
  ])("converts %s to an embed URL", (value, expected) => {
    expect(normalizeVideoUrl(value)).toBe(expected);
  });

  it("leaves other providers and existing embed URLs unchanged", () => {
    expect(normalizeVideoUrl("https://player.mais.uol.com.br/video.mp4")).toBe(
      "https://player.mais.uol.com.br/video.mp4",
    );
    expect(normalizeVideoUrl("https://www.youtube.com/embed/video-id")).toBe(
      "https://www.youtube.com/embed/video-id",
    );
  });
});

describe("normalizeSpotifyEmbedUrl", () => {
  it("converts Spotify episode links and preserves existing embeds", () => {
    expect(
      normalizeSpotifyEmbedUrl("https://open.spotify.com/episode/episode-id"),
    ).toBe("https://open.spotify.com/embed/episode/episode-id");
    expect(
      normalizeSpotifyEmbedUrl(
        "https://open.spotify.com/embed/episode/episode-id",
      ),
    ).toBe("https://open.spotify.com/embed/episode/episode-id");
  });

  it("returns null for direct audio sources and unapproved hosts", () => {
    expect(
      normalizeSpotifyEmbedUrl("https://www.soundhelix.com/audio.mp3"),
    ).toBeNull();
    expect(
      normalizeSpotifyEmbedUrl("https://spotify.example/episode/episode-id"),
    ).toBeNull();
  });
});

describe("activeSorted", () => {
  const item = (
    id: number,
    dataPublicacao: string,
    ativo = true,
  ): CoreItem => ({
    id,
    titulo: `Item ${id}`,
    texto: "",
    imagem: "",
    dataPublicacao,
    tags: "",
    link: "",
    ativo,
  });

  it("sorts by publication date and excludes inactive items", () => {
    const items = [
      item(1, "2024-01-01"),
      item(2, "2024-03-01", false),
      item(3, "2024-02-01"),
    ];

    expect(activeSorted(items).map(({ id }) => id)).toEqual([3, 1]);
    expect(items.map(({ id }) => id)).toEqual([1, 2, 3]);
  });
});
