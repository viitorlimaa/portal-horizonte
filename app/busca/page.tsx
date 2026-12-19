import type { Metadata } from "next";
import { SearchResults } from "@/components/portal";
import { searchItems } from "@/lib/api/queries";

export const metadata: Metadata = {
  title: "Buscar",
  description: "Encontre notícias, vídeos, podcasts e galerias no Horizonte.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim();
  const results = query
    ? await searchItems(query)
    : { news: [], videos: [], podcasts: [], galleries: [] };
  const count = Object.values(results).reduce(
    (sum, items) => sum + items.length,
    0,
  );

  return (
    <main className="page-shell listing-page">
      <div className="page-heading">
        <span className="eyebrow">PESQUISA</span>
        <h1 className="serif">
          {query ? <>Resultados para “{query}”</> : "O que você procura?"}
        </h1>
        {query && (
          <p>
            {count}{" "}
            {count === 1 ? "resultado encontrado" : "resultados encontrados"}
          </p>
        )}
      </div>
      {query ? (
        count > 0 ? (
          <SearchResults groups={results} />
        ) : (
          <p className="empty-state">
            Nenhum conteúdo encontrado. Tente outros termos.
          </p>
        )
      ) : (
        <p className="empty-state">
          Use a busca no topo da página para encontrar notícias, vídeos,
          podcasts e galerias.
        </p>
      )}
    </main>
  );
}
