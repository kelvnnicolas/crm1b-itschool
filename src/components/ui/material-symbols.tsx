import {
  Users,
  Banknote,
  ChartNoAxesCombined,
  Clock,
  BadgeCheck,
  CircleHelp,
  AlertTriangle,
  Info,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

const icons: Record<string, typeof Users> = {
  group_add: Users,
  payments: Banknote,
  auto_graph: ChartNoAxesCombined,
  schedule: Clock,
  verified: BadgeCheck,
  warning: AlertTriangle,
  info: Info,
  trending_up: TrendingUp,
  trending_down: TrendingDown,
};

export function MaterialSymbols({
  name,
  className,
  "aria-hidden": hidden = true,
}: {
  name: string;
  className?: string;
  "aria-hidden"?: boolean;
}) {
  const Icon = icons[name] ?? CircleHelp;
  return <Icon className={className} size="1em" aria-hidden={hidden} />;
}
