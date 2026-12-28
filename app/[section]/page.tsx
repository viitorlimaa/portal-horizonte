import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ItemGrid, Pagination } from "@/components/portal";
import { ApiRequestError } from "@/lib/api/client";
import {
  getGalleries,
  getNews,
  getPodcasts,
  getVideos,
} from "@/lib/api/queries";

const sections = {
  noticias: { resource: "news", title: "Notícias" },
  videos: { resource: "videos", title: "Vídeos" },
  podcasts: { resource: "podcasts", title: "Podcasts" },
  galerias: { resource: "galleries", title: "Galerias" },
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  const title = sections[section as keyof typeof sections]?.title ?? "Conteúdo";
  return {
    title,
    description: `${title} do Horizonte: histórias para ler, ver e ouvir.`,
  };
}

export default async function SectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ section: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { section } = await params;
  const { page: rawPage } = await searchParams;
  const selected = sections[section as keyof typeof sections];
  if (!selected) notFound();

  const parsedPage = Number(rawPage);
  const page =
    Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const fetchers = {
    news: getNews,
    videos: getVideos,
    podcasts: getPodcasts,
    galleries: getGalleries,
  };
  let response;
  try {
    response = await fetchers[selected.resource](page, 12);
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) notFound();
    throw error;
  }

  const { Data, Total, Qtd } = response.result;
  const totalPages = Qtd > 0 ? Math.ceil(Total / Qtd) : 0;
  if (Total === 0 ? page !== 1 : page > totalPages) notFound();

  return (
    <main className="page-shell listing-page">
      <div className="page-heading">
        <span className="eyebrow">
          HORIZONTE · {selected.title.toLocaleUpperCase("pt-BR")}
        </span>
        <h1 className="serif">{selected.title}</h1>
        <p>{response.visibleCount} conteúdos nesta página</p>
      </div>
      <ItemGrid items={Data} type={selected.resource} />
      <Pagination page={page} totalPages={totalPages} base={`/${section}`} />
    </main>
  );
}
