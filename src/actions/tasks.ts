"use server";

import { requireSession } from "@/lib/supabase/server";
import { entityType, taskStatus, text, isUuid } from "@/lib/forms";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function getTasks(filters?: {
  status?: string;
  assignedTo?: string;
}) {
  const { db } = await requireSession();
  let query = db
    .from("tasks")
    .select("*, assigned_to_profile:profiles!assigned_to(full_name)")
    .order("due_date")
    .order("created_at", { ascending: false });
  const status = taskStatus(filters?.status ?? "");
  if (status) query = query.eq("status", status);
  if (filters?.assignedTo) query = query.eq("assigned_to", filters.assignedTo);
  const { data, error } = await query;
  if (error) throw new Error("Não foi possível carregar as tarefas.");
  const related = (kind: "contact" | "lead") => [
    ...new Set(
      data.flatMap((t) =>
        t.entity_type === kind && t.entity_id ? [t.entity_id] : [],
      ),
    ),
  ];
  const contacts = related("contact"),
    leads = related("lead");
  const [people, deals] = await Promise.all([
    contacts.length
      ? db.from("contacts").select("id,name").in("id", contacts)
      : { data: [], error: null },
    leads.length
      ? db.from("leads").select("id,title").in("id", leads)
      : { data: [], error: null },
  ]);
  if (people.error || deals.error)
    throw new Error("Não foi possível carregar os vínculos das tarefas.");
  const names = new Map(people.data.map((p) => [p.id, p.name]));
  const titles = new Map(deals.data.map((l) => [l.id, l.title]));
  return data.map((t) => ({
    ...t,
    related: t.entity_id
      ? (t.entity_type === "contact" ? names : titles).get(t.entity_id)
      : undefined,
  }));
}
export async function getTask(id: string) {
  const { db } = await requireSession();
  const { data, error } = await db
    .from("tasks")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Não foi possível carregar a tarefa.");
  return data;
}
async function save(id: string | null, form: FormData) {
  const { db, profile } = await requireSession();
  const title = text(form, "title"),
    due = text(form, "due_date");
  const status = taskStatus(text(form, "status") || "pending");
  const entity_type = entityType(text(form, "entity_type"));
  const entity_id = text(form, "entity_id") || null;
  if (!title || !status || (due && !Number.isFinite(Date.parse(due))))
    return { error: "Confira o título, a data e o status." };
  if (
    (entity_type && (!entity_id || !isUuid(entity_id))) ||
    (!entity_type && entity_id)
  )
    return { error: "Selecione um vínculo válido." };
  const fields = {
    title,
    description: text(form, "description") || null,
    due_date: due || null,
    assigned_to: text(form, "assigned_to") || null,
    status,
    entity_type,
    entity_id,
  } as const;
  const table = db.from("tasks");
  const result = await (
    id
      ? table.update(fields).eq("id", id)
      : table.insert({ ...fields, organization_id: profile.organization_id })
  )
    .select("id")
    .single();
  if (result.error) return { error: "Não foi possível salvar a tarefa." };
  revalidatePath("/", "layout");
  redirect("/tarefas");
}
export async function createTask(form: FormData) {
  return save(null, form);
}
export async function updateTask(id: string, form: FormData) {
  return save(id, form);
}
export async function updateTaskStatus(id: string, value: string) {
  const { db } = await requireSession();
  const status = taskStatus(value);
  if (!status) return { error: "Status inválido." };
  const { error } = await db
    .from("tasks")
    .update({ status })
    .eq("id", id)
    .select("id")
    .single();
  if (error) return { error: "Não foi possível alterar o status." };
  revalidatePath("/", "layout");
  return { success: true };
}
export async function deleteTask(id: string) {
  const { db } = await requireSession();
  const { error } = await db
    .from("tasks")
    .delete()
    .eq("id", id)
    .select("id")
    .single();
  if (error) return { error: "Não foi possível excluir a tarefa." };
  revalidatePath("/", "layout");
  return { success: true };
}
