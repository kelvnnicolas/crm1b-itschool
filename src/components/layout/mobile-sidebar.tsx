"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Kanban,
  CheckSquare,
  GraduationCap,
} from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Contatos", href: "/contatos", icon: Users },
  { label: "Pipeline", href: "/pipeline", icon: Kanban },
  { label: "Tarefas", href: "/tarefas", icon: CheckSquare },
];

export function MobileSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <div>
      <div className="flex items-center gap-3 px-5 py-6 font-bold tracking-tight">
        <GraduationCap className="bg-primary text-white rounded-lg p-1.5 size-9" />
        IT School CRM
      </div>
      <nav aria-label="Principal" className="p-3 space-y-1">
        {items.map(({ label, href, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className={cn(
                "flex gap-3 items-center rounded-lg px-3 py-3 font-medium text-sm",
                active
                  ? "bg-primary text-white"
                  : "hover:bg-muted text-muted-foreground",
              )}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
