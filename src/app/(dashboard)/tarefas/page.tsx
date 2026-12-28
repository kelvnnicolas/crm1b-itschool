import { getTasks } from "@/actions/tasks";
import { TasksClient } from "./tasks-client";
import { taskStatus } from "@/lib/forms";

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const status = taskStatus((await searchParams).status ?? "") ?? "all";
  const tasks = await getTasks({ status });
  return <TasksClient tasks={tasks} status={status} />;
}
