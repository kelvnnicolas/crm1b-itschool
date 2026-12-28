"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { type getTasks, updateTaskStatus, deleteTask } from "@/actions/tasks";

const states = {
  pending: "Pendente",
  completed: "Concluída",
  cancelled: "Cancelada",
};
export function TasksClient({
  tasks,
  status,
}: {
  tasks: Awaited<ReturnType<typeof getTasks>>;
  status: string;
}) {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  function mutate(id: string, next?: string) {
    if (!next && !confirm("Excluir esta tarefa?")) return;
    start(async () => {
      const result = next
        ? await updateTaskStatus(id, next)
        : await deleteTask(id);
      setError(result.error ?? "");
    });
  }
  return (
    <div className="space-y-5">
      <header className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Tarefas</h1>
        <Button asChild>
          <Link href="/tarefas/novo">Nova tarefa</Link>
        </Button>
      </header>
      <nav className="flex gap-1 flex-wrap" aria-label="Filtrar tarefas">
        {Object.entries({ all: "Todas", ...states }).map(([value, label]) => (
          <Link
            key={value}
            href={"/tarefas?status=" + value}
            className={
              "py-2 px-3 rounded-md text-sm " +
              (status === value ? "bg-primary text-white" : "hover:bg-muted")
            }
          >
            {label}
          </Link>
        ))}
      </nav>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <section className="divide-y bg-card rounded-xl shadow-sm">
        {!tasks.length && (
          <p className="p-6 text-muted-foreground">
            Nenhuma tarefa encontrada.
          </p>
        )}
        {tasks.map((t) => (
          <article
            key={t.id}
            className="flex gap-4 p-4 flex-wrap items-center text-sm"
          >
            <div className="flex-1 min-w-52">
              <h2 className="font-semibold break-words">{t.title}</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {t.assigned_to_profile?.full_name || "Sem responsável"}
                {t.related ? " · " + t.related : ""}
              </p>
            </div>
            <time className="text-muted-foreground">
              {t.due_date
                ? new Date(t.due_date).toLocaleString("pt-BR", {
                    dateStyle: "short",
                    timeStyle: "short",
                    timeZone: "America/Sao_Paulo",
                  })
                : "Sem prazo"}
            </time>
            <select
              className="p-2 rounded-md bg-muted"
              aria-label={"Status de " + t.title}
              value={t.status}
              disabled={pending}
              onChange={(e) => mutate(t.id, e.target.value)}
            >
              {Object.entries(states).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <Link
              className="text-primary"
              href={"/tarefas/" + t.id + "/editar"}
            >
              Editar
            </Link>
            <button
              className="text-destructive"
              disabled={pending}
              onClick={() => mutate(t.id)}
            >
              Excluir
            </button>
          </article>
        ))}
      </section>
    </div>
  );
}
