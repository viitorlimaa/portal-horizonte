import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTaggedItems } from "@/lib/api/queries";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag } = await params;
  return {
    title: `Tag ${tag}`,
    description: `Conteúdos do Horizonte marcados com ${tag}.`,
  };
}
import { ItemGrid } from "@/components/portal";
export default async function TagPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  const groups = await getTaggedItems(tag);
  const count = Object.values(groups).reduce(
    (total, items) => total + items.length,
    0,
  );
  if (!count) notFound();
  const labels = {
    news: "Notícias",
    videos: "Vídeos",
    podcasts: "Podcasts",
    galleries: "Galerias",
  };
  return (
    <main className="page-shell listing-page">
      <div className="page-heading">
        <span className="eyebrow">EXPLORAR POR ASSUNTO</span>
        <h1 className="serif">#{tag}</h1>
        <p>{count} conteúdos relacionados</p>
      </div>
      {Object.entries(groups).map(
        ([type, items]) =>
          items.length > 0 && (
            <section className="result-section" key={type}>
              <h2 className="serif">{labels[type as keyof typeof labels]}</h2>
              <ItemGrid items={items} type={type as keyof typeof labels} />
            </section>
          ),
      )}
    </main>
  );
}
