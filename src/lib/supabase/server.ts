import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { Database } from "@/types/database.types";
import { publicConfig } from "./config";

export async function createClient() {
  const store = await cookies();
  const { url, key } = publicConfig();
  return createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(values) {
        try {
          for (const { name, value, options } of values)
            store.set(name, value, options);
        } catch {
          // Server Components only read cookies. The proxy persists refreshed sessions.
        }
      },
    },
  });
}

export const session = cache(async () => {
  const db = await createClient();
  const {
    data: { user },
    error,
  } = await db.auth.getUser();
  if (error || !user) return null;
  const profile = await db
    .from("profiles")
    .select("organization_id, full_name, role")
    .eq("id", user.id)
    .maybeSingle();
  if (profile.error) throw new Error("Não foi possível carregar o perfil.");
  if (!profile.data) return null;
  return { db, user, profile: profile.data };
});

export async function requireSession() {
  const context = await session();
  if (!context) redirect("/login?erro=perfil");
  return context;
}
