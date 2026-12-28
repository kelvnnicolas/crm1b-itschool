"use server";

import { requireSession } from "@/lib/supabase/server";

export async function getDashboardStats() {
  const { db } = await requireSession();
  const [contacts, funnel, tasks, notes] = await Promise.all([
    db.from("contacts").select("id", { head: true, count: "exact" }),
    db.from("pipeline_summary").select("*").order("sort_order"),
    db
      .from("tasks")
      .select("id,title,due_date", { count: "exact" })
      .eq("status", "pending")
      .order("due_date")
      .order("created_at")
      .limit(5),
    db
      .from("notes")
      .select(
        "id,content,entity_type,created_at,author:profiles!created_by(full_name)",
      )
      .order("created_at", { ascending: false })
      .limit(5),
  ]);
  if (contacts.error || funnel.error || tasks.error || notes.error)
    throw new Error("Não foi possível atualizar os indicadores.");
  const stages = funnel.data;
  const leads = stages.reduce((sum, s) => sum + s.deals, 0);
  const won = stages
    .filter((s) => s.outcome === "won")
    .reduce((sum, s) => sum + s.deals, 0);
  const pipelineValue = stages
    .filter((s) => s.outcome === "open")
    .reduce((sum, s) => sum + s.amount, 0);
  return {
    contacts: contacts.count ?? 0,
    leads,
    pipelineValue,
    won,
    conversionRate: leads ? won / leads : null,
    pendingTasks: tasks.count ?? 0,
    tasks: tasks.data,
    notes: notes.data,
    stages: stages.map((s) => ({
      label: s.name,
      count: s.deals,
      percentage: leads ? (100 * s.deals) / leads : 0,
      color:
        s.outcome === "won"
          ? ("success" as const)
          : s.outcome === "lost"
            ? ("error" as const)
            : ("primary" as const),
    })),
  };
}
