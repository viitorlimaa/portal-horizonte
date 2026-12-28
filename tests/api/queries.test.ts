import { afterEach, describe, expect, it, vi } from "vitest";
import { getList } from "../../lib/api/queries";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("getList visible count", () => {
  it("counts only active items while preserving the API total", async () => {
    vi.stubEnv("NEWS_API_URL", "https://api.example.test");
    const inactiveItems = Array.from({ length: 6 }, (_, index) => ({
      id: index + 1,
      titulo: `Vídeo ${index + 1}`,
      texto: "Descrição",
      imagem: "https://images.unsplash.com/photo-123",
      dataPublicacao: "2024-02-29T12:00:00Z",
      tags: "cultura",
      link: "/video",
      ativo: false,
      url: "https://player.mais.uol.com.br/video.mp4",
      duracao: "2:30",
    }));
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            result: { Qtd: 12, Page: 1, Total: 6, Data: inactiveItems },
          }),
          { status: 200 },
        ),
      ),
    );

    const response = await getList("videos", 1, 12);

    expect(response.result.Data).toEqual([]);
    expect(response.visibleCount).toBe(0);
    expect(response.result.Total).toBe(6);
  });
});
