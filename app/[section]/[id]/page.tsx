import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDetail, getNews } from "@/lib/api/queries";
import {
  normalizeDuration,
  normalizeSpotifyEmbedUrl,
  normalizeTags,
  normalizeVideoUrl,
} from "@/lib/api/normalize";
import { GalleryViewer } from "@/components/gallery-viewer";
import { ArticleBody, ArticleCard, SafeImage, Tags } from "@/components/portal";

const sections: Record<
  string,
  { resource: "news" | "videos" | "podcasts" | "galleries"; label: string }
> = {
  noticias: { resource: "news", label: "Notícias" },
  videos: { resource: "videos", label: "Vídeos" },
  podcasts: { resource: "podcasts", label: "Podcasts" },
  galerias: { resource: "galleries", label: "Galerias" },
};

type RouteProps = { params: Promise<{ section: string; id: string }> };
async function loadItem({ params }: RouteProps) {
  const { section, id } = await params;
  const config = sections[section];
  const numericId = Number(id);
  if (!config || !Number.isSafeInteger(numericId) || numericId < 1) return null;
  const item = await getDetail(config.resource, numericId);
  return item ? { item, config, section } : null;
}

export async function generateMetadata(props: RouteProps): Promise<Metadata> {
  const result = await loadItem(props);
  if (!result) return { title: "Conteúdo não encontrado" };
  const { item } = result;
  const description = item.texto.slice(0, 160);
  return {
    title: item.titulo,
    description,
    openGraph: {
      title: item.titulo,
      description,
      type: "article",
      images: /^https?:\/\//i.test(item.imagem) ? [item.imagem] : [],
    },
  };
}

function safeExternalUrl(href: string): string | null {
  try {
    const url = new URL(href);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function SourceLink({ href, label }: { href: string; label: string }) {
  const safeHref = safeExternalUrl(href);
  return safeHref ? (
    <a
      className="source-link"
      href={safeHref}
      target="_blank"
      rel="noopener noreferrer"
    >
      {label} <span aria-hidden="true">↗</span>
    </a>
  ) : null;
}

export default async function DetailPage(props: RouteProps) {
  const result = await loadItem(props);
  if (!result) notFound();
  const { item, config, section } = result;
  const mediaUrl = "url" in item ? safeExternalUrl(item.url) : null;
  const duration = "duracao" in item ? normalizeDuration(item.duracao) : null;
  const isVideo = config.resource === "videos";
  const isPodcast = config.resource === "podcasts";
  const isGallery = config.resource === "galleries";
  const videoUrl = isVideo && mediaUrl ? normalizeVideoUrl(mediaUrl) : mediaUrl;
  const spotifyEmbedUrl =
    isPodcast && mediaUrl ? normalizeSpotifyEmbedUrl(mediaUrl) : null;
  const sourceLabel = isVideo
    ? "Assistir na fonte"
    : isPodcast
      ? "Ouvir na fonte"
      : "Ler na fonte original";
  const related =
    config.resource === "news"
      ? (await getNews(1, 50)).result.Data.filter(
          (article) =>
            article.id !== item.id &&
            normalizeTags(article.tags).some((tag) =>
              normalizeTags(item.tags).includes(tag),
            ),
        ).slice(0, 4)
      : [];

  return (
    <main className="page-shell detail-page">
      <Link className="back-link" href={`/${section}`}>
        ← Voltar para {config.label}
      </Link>
      <article>
        <header className="detail-header">
          {"chapeu" in item && <span className="eyebrow">{item.chapeu}</span>}
          <h1 className="serif">{item.titulo}</h1>
          <p className="detail-deck">{item.texto.split("\n")[0]}</p>
          <div className="detail-byline">
            {"autor" in item && <span>Por {item.autor}</span>}
            <time dateTime={item.dataPublicacao}>
              {new Intl.DateTimeFormat("pt-BR", {
                day: "numeric",
                month: "long",
                year: "numeric",
              }).format(new Date(item.dataPublicacao))}
            </time>
          </div>
        </header>

        {isGallery && "pictures" in item ? (
          <GalleryViewer pictures={item.pictures} title={item.titulo} />
        ) : isVideo && "url" in item ? (
          <section className="media-player" aria-label="Reprodutor de vídeo">
            <div className="video-frame">
              <div className="video-poster">
                <SafeImage
                  src={item.imagem}
                  alt={`Miniatura de ${item.titulo}`}
                />
              </div>
              {videoUrl && (
                <iframe
                  src={videoUrl}
                  title={`Vídeo: ${item.titulo}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  loading="lazy"
                />
              )}
            </div>
            <div className="player-caption">
              {duration && <span>Duração: {duration}</span>}
              <SourceLink href={item.link} label={sourceLabel} />
            </div>
          </section>
        ) : isPodcast && "url" in item ? (
          <section className="audio-player" aria-label="Reprodutor de podcast">
            <div className="audio-cover">
              <SafeImage
                src={item.imagem}
                alt={`Capa do podcast ${item.titulo}`}
              />
            </div>
            <div className="audio-controls">
              <h2 className="serif">Ouça este episódio</h2>
              {spotifyEmbedUrl ? (
                <iframe
                  src={spotifyEmbedUrl}
                  title={`Ouvir ${item.titulo} no Spotify`}
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                />
              ) : mediaUrl ? (
                <audio
                  controls
                  preload="metadata"
                  src={mediaUrl}
                  aria-label={`Ouvir podcast: ${item.titulo}`}
                >
                  Seu navegador não suporta áudio.
                </audio>
              ) : null}
              {duration && <span>Duração: {duration}</span>}
              <SourceLink href={item.link} label={sourceLabel} />
            </div>
          </section>
        ) : (
          <div className="detail-cover">
            <SafeImage src={item.imagem} alt={item.titulo} priority />
          </div>
        )}

        <ArticleBody text={item.texto} />
        <div className="article-footer">
          <Tags tags={item.tags} />
          {config.resource === "news" && (
            <SourceLink href={item.link} label={sourceLabel} />
          )}
        </div>
      </article>

      {related.length > 0 && (
        <section className="related-stories">
          <div className="section-title">
            <h2 className="serif">Leia também</h2>
          </div>
          <div className="news-grid">
            {related.map((article) => (
              <ArticleCard key={article.id} item={article} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
