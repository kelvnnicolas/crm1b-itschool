"use server";

import { requireSession } from "@/lib/supabase/server";
import { entityType, text, isUuid } from "@/lib/forms";
import { revalidatePath } from "next/cache";

export async function getNotes(type: "contact" | "lead", id: string) {
  const { db, user } = await requireSession();
  const { data, error } = await db
    .from("notes")
    .select(
      "id,content,created_at,created_by,author:profiles!created_by(full_name)",
    )
    .eq("entity_type", type)
    .eq("entity_id", id)
    .order("created_at", { ascending: false });
  if (error) throw new Error("Não foi possível carregar as notas.");
  return data.map((n) => ({ ...n, owned: n.created_by === user.id }));
}
export async function createNote(form: FormData) {
  const { db, user, profile } = await requireSession();
  const entity_type = entityType(text(form, "entity_type")),
    entity_id = text(form, "entity_id"),
    content = text(form, "content");
  if (!entity_type || !isUuid(entity_id) || !content)
    return { error: "Informe uma entidade e o conteúdo da nota.", status: 400 };
  const { data, error } = await db
    .from("notes")
    .insert({
      entity_type,
      entity_id,
      content,
      created_by: user.id,
      organization_id: profile.organization_id,
    })
    .select()
    .single();
  if (error) return { error: "Não foi possível criar a nota.", status: 400 };
  revalidatePath("/", "layout");
  return { data };
}
export async function updateNote(id: string, form: FormData) {
  const { db, user } = await requireSession();
  const content = text(form, "content");
  if (!content || !isUuid(id)) return { error: "Nota inválida.", status: 400 };
  const { data, error } = await db
    .from("notes")
    .update({ content })
    .eq("id", id)
    .eq("created_by", user.id)
    .select("id")
    .maybeSingle();
  if (error || !data)
    return {
      error: "Nota indisponível para edição.",
      status: error ? 500 : 404,
    };
  revalidatePath("/", "layout");
  return { success: true };
}
export async function deleteNote(id: string) {
  const { db, user } = await requireSession();
  if (!isUuid(id)) return { error: "Nota inválida.", status: 400 };
  const { data, error } = await db
    .from("notes")
    .delete()
    .eq("id", id)
    .eq("created_by", user.id)
    .select("id")
    .maybeSingle();
  if (error || !data)
    return {
      error: "Nota indisponível para exclusão.",
      status: error ? 500 : 404,
    };
  revalidatePath("/", "layout");
  return { success: true };
}
