"use client";

export default function DashboardError({ reset }: { reset: () => void }) {
  return (
    <section className="space-y-3" role="alert">
      <h1 className="text-xl font-bold">Não foi possível carregar os dados</h1>
      <p>Confira a conexão e tente novamente.</p>
      <button className="text-primary underline" onClick={reset}>
        Tentar novamente
      </button>
    </section>
  );
}
