"use client";

import { useState, useTransition } from "react";
import { moveLead, type getLeads, type getLeadStages } from "@/actions/leads";
import type { getContactsForSelect } from "@/actions/contacts-select";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { DealCard } from "@/components/prototype/deal-card";
import { LeadFormDialog } from "./lead-form-dialog";

type Props = {
  stages: Awaited<ReturnType<typeof getLeadStages>>;
  leads: Awaited<ReturnType<typeof getLeads>>;
  contacts: Awaited<ReturnType<typeof getContactsForSelect>>;
};
export function PipelineClient({ stages, leads, contacts }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const current = leads.find((l) => l.id === selected);
  function move(id: string, stage: string) {
    if (pending || !leads.some((l) => l.id === id && l.stage_id !== stage))
      return;
    setError("");
    start(async () => {
      const result = await moveLead(id, stage);
      if (result.error) setError(result.error);
    });
  }
  return (
    <div className="space-y-5">
      <header className="flex justify-between gap-2 items-center flex-wrap">
        <h1 className="text-2xl font-bold">Pipeline de vendas</h1>
        <Button disabled={!stages.length} onClick={() => setSelected("new")}>
          Novo lead
        </Button>
      </header>
      {!stages.length && (
        <p>Configure as etapas da organização para começar.</p>
      )}
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <div
        className="flex items-stretch gap-4 overflow-x-auto pb-4"
        aria-busy={pending}
      >
        {stages.map((stage) => {
          const list = leads.filter((l) => l.stage_id === stage.id);
          return (
            <section
              key={stage.id}
              aria-label={stage.name}
              className="w-[17rem] shrink-0 p-3 space-y-3 rounded-xl bg-surface-container border border-outline-variant/40"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                move(e.dataTransfer.getData("text/plain"), stage.id);
              }}
            >
              <div>
                <h2 className="flex justify-between font-semibold text-sm">
                  {stage.name} <span>{list.length}</span>
                </h2>
                <p className="text-xs text-muted-foreground">
                  {list
                    .reduce((sum, l) => sum + (l.value ?? 0), 0)
                    .toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                </p>
              </div>
              {!list.length && (
                <p className="text-sm p-4 text-muted-foreground">Sem leads</p>
              )}
              {list.map((l) => (
                <div key={l.id} className="bg-card rounded-lg shadow-sm">
                  <DealCard
                    id={l.id}
                    title={l.title}
                    stage={stage.name}
                    value={l.value ?? 0}
                    source={l.contact?.name}
                    onClick={() => setSelected(l.id)}
                    onDragStart={(e) =>
                      e.dataTransfer.setData("text/plain", l.id)
                    }
                  />
                  <div className="border-t px-3 py-2 flex gap-3 text-xs text-primary">
                    <button onClick={() => setSelected(l.id)}>Editar</button>
                    <select
                      aria-label={"Mover " + l.title}
                      className="min-w-0 ml-auto max-w-40"
                      disabled={pending}
                      value={l.stage_id}
                      onChange={(e) => move(l.id, e.target.value)}
                    >
                      {stages.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </section>
          );
        })}
      </div>
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="sm:max-w-lg max-h-[90dvh] overflow-auto">
          <DialogTitle>{current ? "Editar lead" : "Novo lead"}</DialogTitle>
          <LeadFormDialog
            key={selected}
            lead={current}
            stages={stages}
            contacts={contacts}
            close={() => setSelected(null)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
