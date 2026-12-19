export type CoreItem = {
  id: number;
  titulo: string;
  texto: string;
  imagem: string;
  dataPublicacao: string;
  tags: string;
  link: string;
  ativo: boolean;
};
export type News = CoreItem & { chapeu: string; autor: string };
export type Video = CoreItem & { url: string; duracao: string };
export type Podcast = CoreItem & { url: string; duracao: string };
export type Picture = {
  thumb: string;
  thumbNail: string;
  credito: string;
  legenda: string;
};
export type Gallery = CoreItem & { pictures: Picture[] };
export type Resource = "news" | "videos" | "podcasts" | "galleries";
export type ApiList<T> = {
  result: { Qtd: number; Page: number; Total: number; Data: T[] };
};
export type ApiDetail<T> = { result: T };
export type ApiError = {
  error:
    string | { formErrors: string[]; fieldErrors: Record<string, string[]> };
};
export type AnyItem = News | Video | Podcast | Gallery;
