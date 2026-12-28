"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { getNotes } from "@/actions/notes";

type Props = {
  entityType: "contact" | "lead";
  entityId: string;
  initialNotes: Awaited<ReturnType<typeof getNotes>>;
};

export function NotesSection({ entityType, entityId, initialNotes }: Props) {
  const router = useRouter();
  const [editing, setEditing] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function save(method: string, id?: string, form?: FormData) {
    if (method === "DELETE" && !confirm("Excluir esta nota?")) return;
    setError("");
    setPending(true);
    try {
      form?.set("entity_type", entityType);
      form?.set("entity_id", entityId);
      const result = await fetch("/api/notes" + (id ? "/" + id : ""), {
        method,
        body: form,
      });
      if (!result.ok) throw new Error();
      setEditing(null);
      router.refresh();
      return true;
    } catch {
      setError("Não foi possível salvar a alteração. Confira sua sessão.");
    } finally {
      setPending(false);
    }
  }
  return (
    <section className="bg-card rounded-xl border p-4 space-y-3">
      <h2 className="font-semibold">Notas ({initialNotes.length})</h2>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <form
        className="space-y-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = e.currentTarget;
          if (await save("POST", undefined, new FormData(f))) f.reset();
        }}
      >
        <Textarea
          name="content"
          required
          placeholder="Escreva uma nota"
          aria-label="Nova nota"
        />
        <Button size="sm" disabled={pending}>
          Adicionar nota
        </Button>
      </form>
      {initialNotes.map((n) => (
        <article key={n.id} className="border-t pt-2 text-sm space-y-2">
          <div className="text-muted-foreground text-xs">
            {n.author?.full_name || "Sem autor"} ·{" "}
            {new Date(n.created_at).toLocaleDateString("pt-BR", {
              timeZone: "America/Sao_Paulo",
            })}
          </div>
          {editing === n.id ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void save("PATCH", n.id, new FormData(e.currentTarget));
              }}
            >
              <Textarea
                name="content"
                aria-label="Editar nota"
                required
                defaultValue={n.content}
              />
              <Button size="sm" disabled={pending}>
                Salvar nota
              </Button>{" "}
              <Button
                type="button"
                variant="ghost"
                onClick={() => setEditing(null)}
              >
                Cancelar
              </Button>
            </form>
          ) : (
            <>
              <p className="whitespace-pre-wrap break-words">{n.content}</p>
              {n.owned && (
                <div className="flex gap-3">
                  <button
                    type="button"
                    className="text-primary"
                    onClick={() => setEditing(n.id)}
                  >
                    Editar nota
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    className="text-destructive"
                    onClick={() => save("DELETE", n.id)}
                  >
                    Excluir nota
                  </button>
                </div>
              )}
            </>
          )}
        </article>
      ))}
    </section>
  );
}
