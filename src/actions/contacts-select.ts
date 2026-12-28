"use server";

import { requireSession } from "@/lib/supabase/server";

export async function getContactsForSelect() {
  const { db: supabase } = await requireSession();
  const { data, error } = await supabase
    .from("contacts")
    .select("id, name, email, company")
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);
  return data ?? [];
}
