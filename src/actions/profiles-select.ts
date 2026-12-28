"use server";

import { requireSession } from "@/lib/supabase/server";

export async function getProfilesForSelect() {
  const { db: supabase } = await requireSession();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name")
    .order("full_name", { ascending: true });

  if (error) throw new Error(error.message);
  return data ?? [];
}
