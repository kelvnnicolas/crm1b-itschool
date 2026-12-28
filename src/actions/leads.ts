"use server";

import { requireSession } from "@/lib/supabase/server";
import { text, isUuid } from "@/lib/forms";
import { revalidatePath } from "next/cache";

export async function getLeadStages() {
  const { db } = await requireSession();
  const { data, error } = await db
    .from("lead_stages")
    .select("*")
    .order("sort_order")
    .order("id");
  if (error) throw new Error("Não foi possível carregar as etapas.");
  return data;
}
export async function getLeads() {
  const { db } = await requireSession();
  const { data, error } = await db
    .from("leads")
    .select("*, contact:contacts(name,email,phone)")
    .order("created_at", { ascending: false })
    .order("id");
  if (error) throw new Error("Não foi possível carregar as oportunidades.");
  return data;
}

function finish(error: unknown) {
  if (error)
    return {
      error:
        "Não foi possível salvar a alteração. Confira a etapa e o contato.",
    };
  revalidatePath("/", "layout");
  return { success: true };
}

async function save(id: string | null, form: FormData) {
  const { db, profile } = await requireSession();
  const fields = {
    title: text(form, "title"),
    value: Number(text(form, "value") || 0),
    stage_id: text(form, "stage_id"),
    contact_id: text(form, "contact_id") || null,
  };
  if (
    !fields.title ||
    !isUuid(fields.stage_id) ||
    !Number.isFinite(fields.value) ||
    fields.value < 0
  )
    return { error: "Informe título, etapa e valor válido." };
  const table = db.from("leads");
  const result = await (
    id
      ? table.update(fields).eq("id", id)
      : table.insert({ ...fields, organization_id: profile.organization_id })
  )
    .select("id")
    .single();
  return finish(result.error);
}
export async function createLead(form: FormData) {
  return save(null, form);
}
export async function updateLead(id: string, form: FormData) {
  return save(id, form);
}
export async function moveLead(id: string, stageId: string) {
  const { db } = await requireSession();
  return finish(
    (
      await db
        .from("leads")
        .update({ stage_id: stageId })
        .eq("id", id)
        .select("id")
        .single()
    ).error,
  );
}
export async function deleteLead(id: string) {
  const { db } = await requireSession();
  return finish(
    (await db.from("leads").delete().eq("id", id).select("id").single()).error,
  );
}
