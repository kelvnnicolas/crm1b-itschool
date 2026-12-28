"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createLead, updateLead, deleteLead } from "@/actions/leads";
import type { Tables } from "@/types/database.types";

type Props = {
  lead?: Tables<"leads">;
  stages: { id: string; name: string }[];
  contacts: { id: string; name: string }[];
  close: () => void;
};

export function LeadFormDialog({ lead, stages, contacts, close }: Props) {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  function submit(form?: FormData) {
    start(async () => {
      const result = form
        ? lead
          ? await updateLead(lead.id, form)
          : await createLead(form)
        : await deleteLead(lead!.id);
      if (result.error) setError(result.error);
      else close();
    });
  }
  return (
    <form
      className="space-y-4 text-sm"
      onSubmit={(e) => {
        e.preventDefault();
        submit(new FormData(e.currentTarget));
      }}
    >
      {error && (
        <p className="text-destructive" role="alert">
          {error}
        </p>
      )}
      <label className="grid gap-2">
        Título
        <Input name="title" required defaultValue={lead?.title} />
      </label>
      <label className="grid gap-2">
        Valor (R$)
        <Input
          name="value"
          type="number"
          min="0"
          step="0.01"
          defaultValue={lead?.value ?? 0}
        />
      </label>
      <label className="grid gap-2">
        Etapa
        <select
          className="border rounded-md p-2"
          name="stage_id"
          required
          defaultValue={lead?.stage_id}
        >
          {stages.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2">
        Contato
        <select
          className="border rounded-md p-2"
          name="contact_id"
          defaultValue={lead?.contact_id ?? ""}
        >
          <option value="">Nenhum</option>
          {contacts.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={pending}>
          {lead ? "Salvar lead" : "Criar lead"}
        </Button>
        {lead && (
          <>
            <a
              className="text-primary"
              href={"/pipeline/" + lead.id + "/notas"}
            >
              Notas
            </a>
            <button
              className="text-destructive ml-auto"
              type="button"
              disabled={pending}
              onClick={() => {
                if (confirm("Excluir este lead?")) submit();
              }}
            >
              Excluir
            </button>
          </>
        )}
      </div>
    </form>
  );
}
