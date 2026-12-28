import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/supabase/server";
import { getNotes } from "@/actions/notes";
import { NotesSection } from "@/components/notes/notes-section";

export default async function LeadNotes({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { db } = await requireSession();
  const { id } = await params;
  const { data: lead, error } = await db
    .from("leads")
    .select("title")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Não foi possível carregar o lead.");
  if (!lead) notFound();
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link className="text-primary" href="/pipeline">
        Voltar ao pipeline
      </Link>
      <h1 className="text-2xl font-bold">{lead.title}</h1>
      <NotesSection
        entityType="lead"
        entityId={id}
        initialNotes={await getNotes("lead", id)}
      />
    </div>
  );
}
