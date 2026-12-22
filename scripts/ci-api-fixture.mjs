import { createServer } from "node:http";

const host = "127.0.0.1";
const port = Number(process.env.PORT ?? 4173);

const coreItem = {
  id: 1,
  titulo: "Conteúdo sintético de validação",
  texto: "Texto sintético servido exclusivamente durante a validação do build.",
  imagem: "/placeholder.svg",
  dataPublicacao: "2024-01-15T12:00:00Z",
  tags: "ci-fixture",
  link: "https://example.invalid/ci-fixture",
  ativo: true,
};

const items = {
  news: {
    ...coreItem,
    chapeu: "Fixture de CI",
    autor: "Fixture de CI",
  },
  videos: {
    ...coreItem,
    url: "https://player.mais.uol.com.br/fixture.mp4",
    duracao: "2:30",
  },
  podcasts: {
    ...coreItem,
    url: "https://www.soundhelix.com/fixture.mp3",
    duracao: "2:30",
  },
  galleries: {
    ...coreItem,
    pictures: [
      {
        thumb: "/placeholder.svg",
        thumbNail: "/placeholder.svg",
        credito: "Fixture de CI",
        legenda: "Imagem sintética de validação",
      },
    ],
  },
};

function sendJson(response, status, body) {
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
  });
  response.end(JSON.stringify(body));
}

const server = createServer((request, response) => {
  if (request.method !== "GET") {
    sendJson(response, 405, { error: "Method not allowed" });
    return;
  }

  const { pathname } = new URL(request.url ?? "/", `http://${host}:${port}`);
  if (pathname === "/health") {
    sendJson(response, 200, { status: "ok" });
    return;
  }

  const match =
    /^\/api\/v1\/(news|videos|podcasts|galleries)\/(\d+)(?:\/(\d+))?$/.exec(
      pathname,
    );
  if (!match) {
    sendJson(response, 404, { error: "Fixture endpoint not found" });
    return;
  }

  const [, resource, firstNumber, secondNumber] = match;
  const item = items[resource];
  if (secondNumber !== undefined) {
    const page = Number(firstNumber);
    if (page < 1 || Number(secondNumber) < 1) {
      sendJson(response, 400, { error: "Invalid pagination parameters" });
      return;
    }

    sendJson(response, 200, {
      result: { Qtd: 1, Page: page, Total: 1, Data: [item] },
    });
    return;
  }

  if (Number(firstNumber) !== item.id) {
    sendJson(response, 404, { error: "Fixture item not found" });
    return;
  }

  sendJson(response, 200, { result: item });
});

server.listen(port, host, () => {
  console.log(`CI API fixture listening on http://${host}:${port}`);
});
