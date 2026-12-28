import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database.types";
import { publicConfig } from "@/lib/supabase/config";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, key } = publicConfig();
  const db = createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(values, headers) {
        for (const { name, value } of values) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of values)
          response.cookies.set(name, value, options);
        for (const [name, value] of Object.entries(headers ?? {}))
          response.headers.set(name, String(value));
      },
    },
  });
  const {
    data: { user },
  } = await db.auth.getUser();
  const path = request.nextUrl.pathname;
  if (!user && path !== "/login") {
    const denied = path.startsWith("/api/")
      ? NextResponse.json({ error: "Sessão necessária." }, { status: 401 })
      : NextResponse.redirect(new URL("/login", request.url), 303);
    for (const cookie of response.cookies.getAll()) denied.cookies.set(cookie);
    denied.headers.set("Cache-Control", "private, no-store");
    return denied;
  }
  return response;
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/dashboard/:path*",
    "/contatos/:path*",
    "/pipeline/:path*",
    "/tarefas/:path*",
    "/api/:path*",
  ],
};
