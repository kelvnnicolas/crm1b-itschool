"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";

interface Props {
  initialData?: {
    title: string;
    description: string;
    due_date: string;
    status: string;
    assigned_to: string;
    entity_type: string;
    entity_id: string;
  };
  action: (form: FormData) => Promise<{ error?: string }>;
  profiles: { id: string; full_name: string | null }[];
  contacts: { id: string; name: string }[];
  leads: { id: string; title: string }[];
}

function localTime(value?: string) {
  if (!value) return "";
  const d = new Date(value);
  return new Date(d.getTime() - 3 * 3600000).toISOString().slice(0, 16);
}

export function TaskForm({
  initialData: t,
  action,
  profiles,
  contacts,
  leads,
}: Props) {
  const [type, setType] = useState(t?.entity_type ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const select = "w-full border p-2 rounded-md bg-card";
  return (
    <form
      className="text-sm space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setSaving(true);
        const form = new FormData(e.currentTarget);
        const due = form.get("due_date");
        if (due) form.set("due_date", due + ":00-03:00");
        try {
          const result = await action(form);
          if (result?.error) setError(result.error);
        } finally {
          setSaving(false);
        }
      }}
    >
      {error && (
        <p className="text-destructive" role="alert">
          {error}
        </p>
      )}
      <label className="grid gap-2">
        Título
        <Input name="title" defaultValue={t?.title} required />
      </label>
      <label className="grid gap-2">
        Descrição
        <Textarea name="description" defaultValue={t?.description} />
      </label>
      <label className="grid gap-2">
        Vencimento (Brasília)
        <Input
          type="datetime-local"
          name="due_date"
          defaultValue={localTime(t?.due_date)}
        />
      </label>
      <label className="grid gap-2">
        Status
        <select
          className={select}
          name="status"
          defaultValue={t?.status || "pending"}
        >
          <option value="pending">Pendente</option>
          <option value="completed">Concluída</option>
          <option value="cancelled">Cancelada</option>
        </select>
      </label>
      <label className="grid gap-2">
        Responsável
        <select
          className={select}
          name="assigned_to"
          defaultValue={t?.assigned_to}
        >
          <option value="">Sem responsável</option>
          {profiles.map((p) => (
            <option key={p.id} value={p.id}>
              {p.full_name || "Sem nome"}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2">
        Relacionar a
        <select
          className={select}
          name="entity_type"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="">Sem vínculo</option>
          <option value="contact">Contato</option>
          <option value="lead">Lead</option>
        </select>
      </label>
      {type && (
        <label className="grid gap-2">
          {type === "contact" ? "Contato" : "Lead"}
          <select
            className={select}
            name="entity_id"
            key={type}
            required
            defaultValue={t?.entity_type === type ? t.entity_id : ""}
          >
            <option value="">Selecione</option>
            {type === "contact"
              ? contacts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))
              : leads.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
          </select>
        </label>
      )}
      <div className="flex justify-end gap-3">
        <Button asChild variant="outline">
          <Link href="/tarefas">Cancelar</Link>
        </Button>
        <Button type="submit" disabled={saving}>
          Salvar
        </Button>
      </div>
    </form>
  );
}
