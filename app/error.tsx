"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="page-shell error-page" role="alert">
      <span className="eyebrow">HORIZONTE · INDISPONÍVEL</span>
      <h1 className="serif">O servidor está acordando, tente novamente</h1>
      <p>Não foi possível carregar este conteúdo agora.</p>
      <button className="read-link" onClick={() => reset()}>
        Tentar novamente
      </button>
    </main>
  );
}
