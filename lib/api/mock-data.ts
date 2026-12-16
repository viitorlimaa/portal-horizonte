import type { ApiList, News, Video, Podcast, Gallery } from "./types";
// Dados de demonstração são usados apenas em desenvolvimento/demonstração sem NEWS_API_URL.
const img = (id: number) => `https://picsum.photos/seed/folha-${id}/1200/800`;
const common = (
  id: number,
  titulo: string,
  tags: string,
  imagem = img(id),
) => ({
  id,
  titulo,
  texto: `${titulo}. Uma nova cena movimenta o universo da cultura brasileira.\n\nEntre bastidores, sabores e boas histórias, a novidade reúne artistas e público em torno de experiências que merecem ser acompanhadas.\n\nA programação segue nos próximos dias, com novidades para quem acompanha entretenimento e gastronomia.`,
  imagem,
  dataPublicacao: new Date(Date.now() - id * 3600000).toISOString(),
  tags,
  link: "https://www.uol.com.br/",
  ativo: true,
});
export const mockNews: ApiList<News> = {
  result: {
    Qtd: 50,
    Page: 1,
    Total: 9,
    Data: [
      {
        ...common(
          1,
          "Festival reúne música, cinema e sabores brasileiros",
          "cultura,gastronomia",
        ),
        chapeu: "CULTURA & SABOR",
        autor: "Marina Costa",
      },
      {
        ...common(
          2,
          "Chefs brasileiros reinventam clássicos da cozinha afetiva",
          "gastronomia,culinária",
        ),
        chapeu: "À MESA",
        autor: "Rafael Mendes",
      },
      {
        ...common(
          3,
          "Nova temporada chega com encontros inesperados",
          "televisão,entretenimento",
        ),
        chapeu: "NA TV",
        autor: "Lívia Almeida",
      },
      {
        ...common(
          4,
          "O cinema nacional vive um momento de virada",
          "cinema,cultura",
        ),
        chapeu: "TELONA",
        autor: "Caio Martins",
      },
      {
        ...common(
          5,
          "Receitas de família ganham espaço nos restaurantes",
          "gastronomia",
        ),
        chapeu: "SABORES",
        autor: "Marina Costa",
      },
      {
        ...common(
          6,
          "Artistas se encontram em projeto musical inédito",
          "música,cultura",
        ),
        chapeu: "SONS",
        autor: "Pedro Lima",
        imagem: "masterchef-2026.jpg",
      },
      {
        ...common(
          7,
          "Série brasileira conquista público no streaming",
          "televisão",
        ),
        chapeu: "STREAMING",
        autor: "Ana Reis",
      },
      {
        ...common(
          8,
          "Uma nova geração redescobre os discos de vinil",
          "música,cultura",
        ),
        chapeu: "EM CARTAZ",
        autor: "Pedro Lima",
      },
      {
        ...common(
          9,
          "Restaurantes de bairro viram destinos culturais",
          "gastronomia,cidade",
        ),
        chapeu: "NA CIDADE",
        autor: "Rafael Mendes",
      },
      {
        ...common(
          10,
          "Roteiro de fim de semana celebra a comida de rua",
          "gastronomia,roteiros",
        ),
        chapeu: "ROTEIRO",
        autor: "Rafael Mendes",
        ativo: false,
      },
    ],
  },
};
export const mockVideos: ApiList<Video> = {
  result: {
    Qtd: 50,
    Page: 1,
    Total: 4,
    Data: [1, 2, 3, 4].map((id) => ({
      ...common(
        20 + id,
        [
          "Por dentro da cozinha de um chef premiado",
          "Os bastidores do novo reality musical",
          "Como nasce um prato autoral",
          "Uma conversa sobre cultura pop",
        ][id - 1],
        "gastronomia,entretenimento",
      ),
      url: "https://player.mais.uol.com.br/?mediaId=123",
      duracao: ["00:04:36", "24:15", "03:08", "12:42"][id - 1],
    })),
  },
};
export const mockPodcasts: ApiList<Podcast> = {
  result: {
    Qtd: 50,
    Page: 1,
    Total: 4,
    Data: [1, 2, 3, 4].map((id) => ({
      ...common(
        30 + id,
        [
          "A mesa está posta: sabores de infância",
          "O que estamos assistindo?",
          "Criatividade que também se come",
          "As histórias por trás das canções",
        ][id - 1],
        "podcast,cultura",
      ),
      url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
      duracao: ["24:15", "00:32:08", "18:40", "1:05:12"][id - 1],
    })),
  },
};
export const mockGalleries: ApiList<Gallery> = {
  result: {
    Qtd: 50,
    Page: 1,
    Total: 3,
    Data: [1, 2, 3].map((id) => ({
      ...common(
        40 + id,
        [
          "Cores e sabores de um festival brasileiro",
          "Os pratos que contam histórias",
          "Bastidores de uma noite de cinema",
        ][id - 1],
        "fotografia,gastronomia",
      ),
      pictures: Array.from({ length: 4 }, (_, n) => ({
        thumb: img(50 + id * 5 + n),
        thumbNail: img(50 + id * 5 + n),
        credito: "Redação Horizonte",
        legenda: `Um instante especial do encontro — imagem ${n + 1}.`,
      })),
    })),
  },
};
