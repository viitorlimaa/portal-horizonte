import Link from "next/link";
import { Suspense } from "react";
import {
  ArticleCard,
  MediaCard,
  SafeImage,
  SectionTitle,
} from "@/components/portal";
import {
  getNews,
  getVideos,
  getPodcasts,
  getGalleries,
} from "@/lib/api/queries";
import type { News, Video, Podcast, Gallery } from "@/lib/api/types";
async function HomeContent() {
  const [news, videos, podcasts, galleries] = await Promise.all([
    getNews(),
    getVideos(),
    getPodcasts(),
    getGalleries(),
  ]);
  const lead = news.result.Data[0];
  return (
    <main className="page-shell">
      <p className="site-intro">
        Um olhar cuidadoso sobre cultura, entretenimento e gastronomia — com
        histórias para ler, ver e ouvir.
      </p>
      <div className="edition-kicker">
        <span>EDIÇÃO DE HOJE</span>
        <span>01 / CULTURA EM MOVIMENTO</span>
      </div>
      {lead && (
        <section className="hero-story">
          <Link href={`/noticias/${lead.id}`} className="hero-image">
            <SafeImage src={lead.imagem} alt={lead.titulo} priority />
          </Link>
          <div className="hero-copy">
            <span className="eyebrow">{lead.chapeu}</span>
            <h1 className="serif">
              <Link href={`/noticias/${lead.id}`}>{lead.titulo}</Link>
            </h1>
            <p>{lead.texto.split("\n")[0]}</p>
            <div className="card-meta">
              {lead.autor} <span>·</span>{" "}
              {new Intl.DateTimeFormat("pt-BR", {
                day: "numeric",
                month: "long",
                year: "numeric",
              }).format(new Date(lead.dataPublicacao))}
            </div>
            <Link href={`/noticias/${lead.id}`} className="read-link">
              Leia a matéria <span>↗</span>
            </Link>
          </div>
        </section>
      )}
      <section className="news-block">
        <SectionTitle title="Mais notícias" href="/noticias" />
        <div className="news-grid">
          {news.result.Data.slice(1, 5).map((item: News) => (
            <ArticleCard key={item.id} item={item} />
          ))}
        </div>
      </section>
      <MediaSection
        title="Em vídeo"
        href="/videos"
        items={videos.result.Data.slice(0, 4)}
        type="videos"
      />
      <MediaSection
        title="Para ouvir"
        href="/podcasts"
        items={podcasts.result.Data.slice(0, 4)}
        type="podcasts"
      />
      <MediaSection
        title="Em imagens"
        href="/galerias"
        items={galleries.result.Data.slice(0, 3)}
        type="galleries"
      />
    </main>
  );
}
function MediaSection({
  title,
  href,
  items,
  type,
}: {
  title: string;
  href: string;
  items: (Video | Podcast | Gallery)[];
  type: "videos" | "podcasts" | "galleries";
}) {
  return (
    <section className="media-section">
      <SectionTitle title={title} href={href} />
      <div className={`media-grid media-grid-${type}`} aria-label={title}>
        {items.map((item) => (
          <MediaCard key={item.id} item={item} type={type} />
        ))}
      </div>
    </section>
  );
}
export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="page-shell">
          <div className="loading-block">Carregando as histórias de hoje…</div>
        </main>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
