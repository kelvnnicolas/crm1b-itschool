import Link from "next/link";
import { getDashboardStats } from "@/actions/dashboard";
import { KPICard } from "@/components/prototype/kpi-card";
import { FunnelChart } from "@/components/prototype/funnel-chart";
import { TaskList } from "@/components/prototype/task-list";
import { ActivityFeed } from "@/components/prototype/activity-feed";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const stats = await getDashboardStats();
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-wrap gap-3 items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Visão geral</h1>
          <p className="text-sm text-muted-foreground">
            Todos os períodos · {stats.contacts}{" "}
            {stats.contacts === 1
              ? "contato cadastrado"
              : "contatos cadastrados"}
          </p>
        </div>
        <Button asChild>
          <Link href="/pipeline">Abrir pipeline</Link>
        </Button>
      </header>
      <div className="grid grid-cols-1 gap-4 min-[380px]:grid-cols-2 xl:grid-cols-4">
        <KPICard
          title="Leads"
          value={stats.leads}
          icon="group_add"
          iconColor="primary"
        />
        <KPICard
          title="Em negociação"
          value={stats.pipelineValue.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL",
          })}
          icon="payments"
          iconColor="secondary"
        />
        <KPICard
          title="Conversão em vendas"
          value={
            stats.conversionRate === null
              ? "—"
              : stats.conversionRate.toLocaleString("pt-BR", {
                  style: "percent",
                  maximumFractionDigits: 1,
                })
          }
          icon="auto_graph"
          iconColor="success"
        />
        <KPICard
          title="Tarefas pendentes"
          value={stats.pendingTasks}
          icon="schedule"
          iconColor="tertiary"
        />
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 items-start">
        <FunnelChart
          title="Oportunidades por etapa"
          subtitle="Participação no total de leads cadastrados"
          stages={stats.stages}
          footer={{ label: "Vendas ganhas", value: String(stats.won) }}
        />
        <div className="space-y-5">
          <TaskList tasks={stats.tasks} />
          <ActivityFeed notes={stats.notes} />
        </div>
      </div>
    </div>
  );
}
