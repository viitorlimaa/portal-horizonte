import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { validateApiDetail, validateApiList } from "../../lib/api/validation";

beforeEach(() => {
  vi.stubEnv("NEWS_IMAGE_BASE_URL", "");
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

const coreItem = {
  id: 1,
  titulo: "Título",
  texto: "Texto",
  imagem: "https://images.unsplash.com/photo-123",
  dataPublicacao: "2024-02-29T12:00:00Z",
  tags: "cultura",
  link: "/noticia/1",
  ativo: true,
};

const payloads = [
  {
    resource: "news",
    item: { ...coreItem, chapeu: "Cultura", autor: "Equipe" },
  },
  {
    resource: "videos",
    item: {
      ...coreItem,
      url: "https://player.mais.uol.com.br/video.mp4",
      duracao: "2:30",
    },
  },
  {
    resource: "videos",
    item: {
      ...coreItem,
      imagem: "https://i.ytimg.com/vi/example/hqdefault.jpg",
      url: "https://www.youtube.com/watch?v=example",
      duracao: "2:30",
    },
  },
  {
    resource: "videos",
    item: {
      ...coreItem,
      url: "https://youtu.be/example",
      duracao: "2:30",
    },
  },
  {
    resource: "podcasts",
    item: {
      ...coreItem,
      url: "https://www.soundhelix.com/audio.mp3",
      duracao: "12:00",
    },
  },
  {
    resource: "podcasts",
    item: {
      ...coreItem,
      url: "https://open.spotify.com/episode/example",
      duracao: "12:00",
    },
  },
  {
    resource: "galleries",
    item: {
      ...coreItem,
      pictures: [
        {
          thumb: "https://picsum.photos/200",
          thumbNail: "https://pubimg.band.uol.com.br/image.jpg",
          credito: "Fotografia",
          legenda: "Legenda",
        },
      ],
    },
  },
] as const;

const listEnvelope = (item: unknown) => ({
  result: { Qtd: 1, Page: 1, Total: 1, Data: [item] },
});

describe("valid payloads", () => {
  it.each(payloads)(
    "accepts a valid $resource payload",
    ({ resource, item }) => {
      const list = validateApiList(listEnvelope(item), resource);
      const detail = validateApiDetail({ result: item }, resource);

      expect(list.result.Data).toEqual([item]);
      expect(detail.result).toEqual(item);
    },
  );
});

describe("date and structure validation", () => {
  it("rejects impossible publication dates", () => {
    const invalid = { ...coreItem, dataPublicacao: "2024-02-30" };

    expect(() => validateApiDetail({ result: invalid }, "news")).toThrow();
  });

  it("rejects invalid gallery structures", () => {
    const invalid = { ...coreItem, pictures: [] };

    expect(() => validateApiDetail({ result: invalid }, "galleries")).toThrow();
  });
});

describe("allowed image and media hosts", () => {
  it("accepts configured image-base paths and rejects paths outside the base", () => {
    vi.stubEnv("NEWS_IMAGE_BASE_URL", "https://cdn.example.test/assets");
    const allowed = {
      ...coreItemWithNews(),
      imagem: "photos/image.jpg",
    };
    const outsideBase = {
      ...coreItemWithNews(),
      imagem: "https://cdn.example.test/other/image.jpg",
    };

    expect(() => validateApiDetail({ result: allowed }, "news")).not.toThrow();
    expect(() => validateApiDetail({ result: outsideBase }, "news")).toThrow();
  });

  it("rejects unapproved image hosts", () => {
    const invalid = {
      ...coreItem,
      imagem: "https://images.example.test/photo.jpg",
    };

    expect(() => validateApiDetail({ result: invalid }, "news")).toThrow();
  });

  it.each(["image-cdn-fa.spotifycdn.com", "image-cdn-ak.spotifycdn.com"])(
    "accepts Spotify cover images from %s",
    (host) => {
      const podcast = {
        ...coreItem,
        imagem: `https://${host}/image/cover-id`,
        url: "https://open.spotify.com/episode/example",
        duracao: "12:00",
      };

      expect(() =>
        validateApiDetail({ result: podcast }, "podcasts"),
      ).not.toThrow();
    },
  );

  it.each([
    ["videos", "https://not-allowed.example/video.mp4"],
    ["podcasts", "http://www.soundhelix.com/audio.mp3"],
  ] as const)("rejects an unapproved %s media URL", (resource, url) => {
    const item = { ...coreItem, url, duracao: "2:30" };

    expect(() => validateApiDetail({ result: item }, resource)).toThrow();
  });
});

describe("list and detail handling", () => {
  it("discards invalid list items and keeps valid items", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const invalid = { ...coreItem, dataPublicacao: "not-a-date" };
    const response = validateApiList(
      {
        result: {
          Qtd: 2,
          Page: 1,
          Total: 2,
          Data: [coreItemWithNews(), invalid],
        },
      },
      "news",
    );

    expect(response.result.Data).toEqual([coreItemWithNews()]);
    expect(warn).toHaveBeenCalledOnce();
  });

  it("rejects an invalid detail payload", () => {
    expect(() => validateApiDetail({ result: coreItem }, "news")).toThrow();
  });
});

function coreItemWithNews() {
  return { ...coreItem, chapeu: "Cultura", autor: "Equipe" };
}
