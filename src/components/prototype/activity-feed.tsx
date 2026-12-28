import type { getDashboardStats } from "@/actions/dashboard";

export function ActivityFeed({
  notes,
}: {
  notes: Awaited<ReturnType<typeof getDashboardStats>>["notes"];
}) {
  return (
    <section className="rounded-xl bg-card p-5 shadow-sm space-y-3">
      <h2 className="font-semibold">Notas recentes</h2>
      {!notes.length && (
        <p className="text-sm text-muted-foreground">
          Nenhuma nota cadastrada.
        </p>
      )}
      {notes.map((n) => (
        <article key={n.id} className="border-l-2 border-primary/40 pl-3">
          <p className="text-xs text-muted-foreground">
            {n.entity_type === "lead" ? "Lead" : "Contato"} ·{" "}
            {n.author?.full_name || "Sem autor"} ·{" "}
            {new Date(n.created_at).toLocaleDateString("pt-BR", {
              timeZone: "America/Sao_Paulo",
            })}
          </p>
          <p className="text-sm line-clamp-2 break-words">{n.content}</p>
        </article>
      ))}
    </section>
  );
}
