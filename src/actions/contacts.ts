"use server";

import { requireSession } from "@/lib/supabase/server";
import { text } from "@/lib/forms";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function getContacts(search = "", page = 1) {
  const { db } = await requireSession();
  const start = (Math.max(1, page) - 1) * 10;
  let query = db
    .from("contacts")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .order("id")
    .range(start, start + 9);
  const term = search
    .trim()
    .slice(0, 100)
    .replace(/["\\%_]/g, " ");
  if (term)
    query = query.or(
      ["name", "email", "phone", "company"]
        .map((field) => field + '.ilike."%' + term + '%"')
        .join(","),
    );
  const { data, error, count } = await query;
  if (error) throw new Error("Não foi possível carregar os contatos.");
  return {
    contacts: data,
    totalCount: count ?? 0,
    totalPages: Math.ceil((count ?? 0) / 10),
  };
}

export async function getContact(id: string) {
  const { db } = await requireSession();
  const { data, error } = await db
    .from("contacts")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Não foi possível carregar o contato.");
  return data;
}

async function save(id: string | null, form: FormData) {
  const { db, profile } = await requireSession();
  const fields = {
    name: text(form, "name"),
    email: text(form, "email") || null,
    company: text(form, "company") || null,
    phone: text(form, "phone") || null,
  };
  if (!fields.name) return { error: "Informe o nome." };
  const table = db.from("contacts");
  const result = await (
    id
      ? table.update(fields).eq("id", id)
      : table.insert({ ...fields, organization_id: profile.organization_id })
  )
    .select("id")
    .single();
  if (result.error) return { error: "Não foi possível salvar o contato." };
  revalidatePath("/", "layout");
  redirect("/contatos");
}
export async function createContact(form: FormData) {
  return save(null, form);
}
export async function updateContact(id: string, form: FormData) {
  return save(id, form);
}
export async function deleteContact(id: string) {
  const { db } = await requireSession();
  const { error } = await db
    .from("contacts")
    .delete()
    .eq("id", id)
    .select("id")
    .single();
  if (error) return { error: "Não foi possível excluir o contato." };
  revalidatePath("/", "layout");
  return { success: true };
}
