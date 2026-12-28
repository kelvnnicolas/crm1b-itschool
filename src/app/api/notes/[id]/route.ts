import { updateNote, deleteNote } from "@/actions/notes";
import { session } from "@/lib/supabase/server";

type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: Request, { params }: Context) {
  if (!(await session()))
    return Response.json({ error: "Perfil necessário." }, { status: 403 });
  const form = await request.formData().catch(() => null);
  if (!form)
    return Response.json({ error: "Formulário inválido." }, { status: 400 });
  const result = await updateNote((await params).id, form);
  return Response.json(result, { status: result.status ?? 200 });
}
export async function DELETE(_: Request, { params }: Context) {
  if (!(await session()))
    return Response.json({ error: "Perfil necessário." }, { status: 403 });
  const result = await deleteNote((await params).id);
  return Response.json(result, { status: result.status ?? 200 });
}
