import Link from "next/link";
import { Plus } from "lucide-react";
import type { getDashboardStats } from "@/actions/dashboard";

export function TaskList({
  tasks,
}: {
  tasks: Awaited<ReturnType<typeof getDashboardStats>>["tasks"];
}) {
  return (
    <section className="rounded-xl bg-card p-5 shadow-sm space-y-3">
      <div className="flex flex-wrap justify-between gap-2">
        <h2 className="font-semibold">Próximas tarefas</h2>
        <Link
          className="inline-flex gap-1 items-center text-primary font-medium text-sm"
          href="/tarefas/novo"
        >
          <Plus size={15} />
          Nova tarefa
        </Link>
      </div>
      {!tasks.length && (
        <p className="text-sm text-muted-foreground">
          Nenhuma tarefa pendente.
        </p>
      )}
      {tasks.map((t) => (
        <Link
          key={t.id}
          href={"/tarefas/" + t.id + "/editar"}
          className="flex items-center justify-between gap-4 text-sm hover:text-primary"
        >
          <span className="truncate">{t.title}</span>
          <span className="text-xs text-muted-foreground shrink-0">
            {t.due_date
              ? new Date(t.due_date).toLocaleDateString("pt-BR", {
                  timeZone: "America/Sao_Paulo",
                })
              : "Sem prazo"}
          </span>
        </Link>
      ))}
    </section>
  );
}
