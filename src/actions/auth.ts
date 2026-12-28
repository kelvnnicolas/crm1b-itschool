"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function login(form: FormData) {
  const db = await createClient();
  const { data, error } = await db.auth.signInWithPassword({
    email: String(form.get("email") ?? "").trim(),
    password: String(form.get("password") ?? ""),
  });
  if (error || !data.user) redirect("/login?erro=credenciais");
  const { data: profile } = await db
    .from("profiles")
    .select("id")
    .eq("id", data.user.id)
    .maybeSingle();
  if (!profile) {
    await db.auth.signOut({ scope: "local" });
    redirect("/login?erro=perfil");
  }
  redirect("/dashboard");
}

export async function logout() {
  const db = await createClient();
  const { error } = await db.auth.signOut({ scope: "local" });
  if (error)
    throw new Error("Não foi possível encerrar a sessão. Tente novamente.");
  redirect("/login");
}
