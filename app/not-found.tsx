import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page-shell error-page">
      <span className="eyebrow">HORIZONTE · 404</span>
      <h1 className="serif">Esta história não está por aqui.</h1>
      <p>O conteúdo pode ter sido removido ou o endereço está incorreto.</p>
      <Link className="read-link" href="/">
        Voltar para a página inicial
      </Link>
    </main>
  );
}
