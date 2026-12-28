import { createNote } from "@/actions/notes";
import { session } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!(await session()))
    return Response.json({ error: "Perfil necessário." }, { status: 403 });
  const form = await request.formData().catch(() => null);
  if (!form)
    return Response.json({ error: "Formulário inválido." }, { status: 400 });
  const result = await createNote(form);
  return result.error
    ? Response.json({ error: result.error }, { status: result.status })
    : Response.json(result.data, { status: 201 });
}
