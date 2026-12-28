"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Search, Sun, Moon, ArrowUpRight, Clock3, Play } from "lucide-react";
import type { AnyItem, News, Video, Podcast, Gallery } from "@/lib/api/types";
import {
  normalizeDuration,
  normalizeSpotifyEmbedUrl,
  normalizeTags,
} from "@/lib/api/normalize";
export function SafeImage({
  src,
  alt,
  className = "",
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const isUrl = /^https?:\/\//i.test(src);
  const url = isUrl ? src : "";
  return url && !failed ? (
    <Image
      src={url}
      alt={alt}
      fill
      sizes="(max-width: 768px) 100vw, 50vw"
      priority={priority}
      className={`object-cover ${className}`}
      onError={() => setFailed(true)}
    />
  ) : (
    <div
      role="img"
      aria-label={alt}
      className={`image-placeholder ${className}`}
    >
      <span>H</span>
      <small>HORIZONTE · IMAGEM INDISPONÍVEL</small>
    </div>
  );
}
export function Header() {
  const [dark, setDark] = useState(false);
  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
  }
  return (
    <header className="site-header">
      <div className="topline">
        <Link href="/" className="brand" aria-label="Horizonte, início">
          <span className="brand-mark">H</span>
          <span>HORIZONTE</span>
        </Link>
        <span className="date-line">
          CULTURA · ENTRETENIMENTO · GASTRONOMIA
        </span>
        <div className="header-actions">
          <form action="/busca" className="search-form">
            <label className="sr-only" htmlFor="search">
              Buscar no Horizonte
            </label>
            <input id="search" name="q" placeholder="Buscar" />
            <button aria-label="Buscar">
              <Search />
            </button>
          </form>
          <button
            className="theme-button"
            type="button"
            onClick={toggle}
            aria-pressed={dark}
            aria-label={dark ? "Ativar tema claro" : "Ativar tema escuro"}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </div>
      </div>
      <nav className="main-nav" aria-label="Navegação principal">
        {[
          ["Notícias", "/noticias"],
          ["Vídeos", "/videos"],
          ["Podcasts", "/podcasts"],
          ["Galerias", "/galerias"],
        ].map(([label, href]) => (
          <Link key={href} href={href}>
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="footer">
      <Link href="/" className="brand">
        <span className="brand-mark">H</span> HORIZONTE
      </Link>
      <p>Histórias que aproximam. Cultura que inspira.</p>
      <span>© 2026 Horizonte — Portal de cultura e entretenimento</span>
    </footer>
  );
}
export function DateLabel({ date }: { date: string }) {
  return (
    <time dateTime={date}>
      {new Intl.DateTimeFormat("pt-BR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date(date))}
    </time>
  );
}
export function ArticleCard({
  item,
  large = false,
}: {
  item: News;
  large?: boolean;
}) {
  return (
    <article className={`article-card ${large ? "article-large" : ""}`}>
      <Link href={`/noticias/${item.id}`} className="card-image">
        <SafeImage src={item.imagem} alt={item.titulo} />
      </Link>
      <div className="card-copy">
        <span className="eyebrow">{item.chapeu}</span>
        <h3 className="serif">
          <Link href={`/noticias/${item.id}`}>{item.titulo}</Link>
        </h3>
        <p className="card-meta">
          {item.autor} <span>·</span> <DateLabel date={item.dataPublicacao} />
        </p>
      </div>
    </article>
  );
}
function mediaHref(type: "videos" | "podcasts" | "galleries", id: number) {
  return `/${type === "galleries" ? "galerias" : type}/${id}`;
}
export function MediaCard({
  item,
  type,
}: {
  item: Video | Podcast | Gallery;
  type: "videos" | "podcasts" | "galleries";
}) {
  const title = item.titulo;
  const duration = "duracao" in item ? normalizeDuration(item.duracao) : null;
  const podcastUrl = type === "podcasts" && "url" in item ? item.url : null;
  const spotifyEmbedUrl = podcastUrl
    ? normalizeSpotifyEmbedUrl(podcastUrl)
    : null;
  return (
    <article className="media-card">
      <Link href={mediaHref(type, item.id)} className="card-image">
        <SafeImage src={item.imagem} alt={title} />
        {duration && (
          <span className="duration">
            <Clock3 /> {duration}
          </span>
        )}
        {type === "videos" && (
          <span className="play-overlay">
            <Play fill="currentColor" />
          </span>
        )}
      </Link>
      <div className="card-copy">
        <h3 className="serif">
          <Link href={mediaHref(type, item.id)}>{title}</Link>
        </h3>
        <p className="card-meta">
          <DateLabel date={item.dataPublicacao} />
        </p>
        {podcastUrl &&
          (spotifyEmbedUrl ? (
            <iframe
              className="card-audio card-audio-embed"
              src={spotifyEmbedUrl}
              title={`Ouvir ${title} no Spotify`}
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
            />
          ) : (
            <audio
              className="card-audio"
              controls
              preload="none"
              src={podcastUrl}
              aria-label={`Ouvir ${title}`}
            >
              Seu navegador não suporta áudio.
            </audio>
          ))}
      </div>
    </article>
  );
}
export function SectionTitle({
  title,
  href,
  label = "Ver todos",
}: {
  title: string;
  href: string;
  label?: string;
}) {
  return (
    <div className="section-title">
      <h2 className="serif">{title}</h2>
      <Link href={href}>
        {label}
        <ArrowUpRight />
      </Link>
    </div>
  );
}
export function Tags({ tags }: { tags: string }) {
  return (
    <div className="tags">
      {normalizeTags(tags).map((tag) => (
        <Link key={tag} href={`/tag/${encodeURIComponent(tag)}`}>
          #{tag}
        </Link>
      ))}
    </div>
  );
}
export function ItemGrid({
  items,
  type,
}: {
  items: AnyItem[];
  type: "news" | "videos" | "podcasts" | "galleries";
}) {
  if (!items.length)
    return <p className="empty-state">Nenhum conteúdo encontrado por aqui.</p>;
  return (
    <div className={`content-grid content-grid-${type}`}>
      {items.map((item) => (
        <div key={`${type}-${item.id}`}>
          {type === "news" ? (
            <ArticleCard item={item as News} />
          ) : (
            <MediaCard item={item as Video | Podcast | Gallery} type={type} />
          )}
        </div>
      ))}
    </div>
  );
}
export function Pagination({
  page,
  totalPages,
  base,
}: {
  page: number;
  totalPages: number;
  base: string;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Paginação">
      {page > 1 && <Link href={`${base}?page=${page - 1}`}>Anterior</Link>}
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
        <Link
          key={n}
          aria-current={n === page ? "page" : undefined}
          className={n === page ? "current" : ""}
          href={`${base}?page=${n}`}
        >
          {n}
        </Link>
      ))}
      {page < totalPages && (
        <Link href={`${base}?page=${page + 1}`}>Próxima</Link>
      )}
    </nav>
  );
}
export function ArticleBody({ text }: { text: string }) {
  return (
    <div className="article-body">
      {text.split(/\n\s*\n/).map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </div>
  );
}
export function SearchResults({
  groups,
}: {
  groups: Record<string, AnyItem[]>;
}) {
  const labels: Record<string, string> = {
    news: "Notícias",
    videos: "Vídeos",
    podcasts: "Podcasts",
    galleries: "Galerias",
  };
  const entries = Object.entries(groups).filter(
    ([, items]) => items.length > 0,
  );
  if (!entries.length)
    return (
      <p className="empty-state">Nenhum conteúdo encontrado com esta tag.</p>
    );
  return (
    <>
      {entries.map(([type, items]) => (
        <section className="result-section" key={type}>
          <SectionTitle
            title={labels[type] ?? type}
            href={
              type === "galleries"
                ? "/galerias"
                : type === "news"
                  ? "/noticias"
                  : `/${type}`
            }
          />
          <ItemGrid
            items={items}
            type={type as "news" | "videos" | "podcasts" | "galleries"}
          />
        </section>
      ))}
    </>
  );
}
