"use client";

import { MaterialSymbols } from "@/components/ui/material-symbols";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface DealCardProps {
  id: string;
  title: string;
  value?: number;
  stage: string;
  source?: string;
  priority?: "Alta" | "Média" | "Baixa";
  daysInStage?: number;
  owner?: {
    name: string;
    avatar?: string;
    initials: string;
  };
  nextAction?: {
    label: string;
    icon: string;
    color: "primary" | "secondary" | "tertiary" | "outline";
  };
  probability?: number;
  alert?: {
    message: string;
    type: "warning" | "error" | "info";
  };
  isSelected?: boolean;
  onClick?: () => void;
  onDragStart?: (e: React.DragEvent) => void;
  className?: string;
}

export function DealCard({
  id,
  title,
  value,
  stage,
  source,
  priority,
  daysInStage,
  owner,
  nextAction,
  probability,
  alert,
  isSelected,
  onClick,
  onDragStart,
  className,
}: DealCardProps) {
  const priorityColors = {
    Alta: "bg-error-container text-on-error-container",
    Média: "bg-surface-container-highest text-on-surface-variant",
    Baixa: "bg-surface-container-high text-on-surface-variant",
  };

  const sourceColors = {
    "Inbound Google": "bg-surface-container text-primary",
    LinkedIn: "bg-secondary-fixed text-on-secondary-fixed-variant",
    "Indicação Direta": "bg-surface-container-highest text-on-surface-variant",
    "Workshop Ágil": "bg-surface-container text-on-surface-variant",
    "Parceria B2B": "bg-surface-container-high text-on-surface-variant",
    Outbound: "bg-surface-container text-secondary",
  };

  return (
    <div
      className={cn(
        "group bg-surface-container-lowest p-space-sm rounded-lg shadow-sm hover:shadow-md transition-all cursor-pointer hover:bg-surface-bright",
        isSelected && "relative",
        isSelected &&
          "before:absolute before:-left-1.5 before:top-3 before:bottom-3 before:w-1.5 before:bg-primary before:rounded-full",
        className,
      )}
      role="button"
      tabIndex={0}
      aria-label={title + " · " + stage}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
      onClick={onClick}
      onDragStart={onDragStart}
      draggable={!!onDragStart}
      id={`deal-${id}`}
    >
      {alert && (
        <div
          className={`bg-surface-container-highest text-on-${alert.type === "warning" ? "primary-fixed-variant" : "error-container"} px-2 py-1 rounded mb-2 flex items-center justify-between`}
        >
          <span className="font-caption text-caption font-bold flex items-center gap-1">
            <MaterialSymbols
              name={alert.type === "warning" ? "warning" : "info"}
              className={`text-[13px] text-${alert.type === "warning" ? "tertiary" : "error"}`}
            />
            {alert.message}
          </span>
          <span className="font-caption text-caption font-semibold">
            {alert.type === "warning" ? "Urgente" : "Atenção"}
          </span>
        </div>
      )}

      <div className="flex items-start justify-between gap-1 mb-1">
        {source && (
          <span
            className={`px-1.5 py-0.5 rounded ${sourceColors[source as keyof typeof sourceColors] || "bg-surface-container text-on-surface-variant"} font-caption text-caption font-semibold uppercase`}
          >
            {source}
          </span>
        )}
        {(daysInStage || priority) && (
          <span
            className={`px-1.5 py-0.5 rounded font-caption text-caption font-semibold ${
              priority
                ? priorityColors[priority]
                : "bg-surface-container-highest text-on-surface-variant"
            }`}
          >
            {daysInStage ? `${daysInStage} dias nesta etapa` : priority}
          </span>
        )}
        {probability && !daysInStage && !priority && (
          <span className="w-2 h-2 rounded-full bg-tertiary" />
        )}
      </div>

      <h4 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors line-clamp-2">
        {title}
      </h4>

      <div className="flex items-center justify-between my-2">
        {value !== undefined && (
          <span className="font-label-md text-label-md text-primary font-bold">
            R$ {value.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
          </span>
        )}
        {owner && (
          <span className="font-caption text-caption text-outline flex items-center gap-1">
            <MaterialSymbols name="person" className="text-[13px]" />
            {owner.name}
          </span>
        )}
        {probability && !owner && !value && (
          <span className="font-caption text-caption text-outline">
            Probabilidade: {probability}%
          </span>
        )}
      </div>

      {nextAction && (
        <div
          className={`bg-surface-container-low p-1.5 rounded-md flex items-center gap-1.5 text-on-surface-variant`}
        >
          <MaterialSymbols
            name={nextAction.icon}
            className={`text-[14px] text-${nextAction.color} shrink-0`}
          />
          <span className="font-caption text-caption line-clamp-1">
            {nextAction.label}
          </span>
        </div>
      )}

      {probability && !nextAction && (
        <div className="w-full bg-surface-container-highest h-1 rounded-full overflow-hidden">
          <div
            className="bg-primary h-full"
            style={{ width: `${probability}%` }}
          />
        </div>
      )}

      {owner?.avatar && (
        <div className="flex items-center justify-between pt-1">
          <span className="font-caption text-caption text-outline">
            Retorno agendado
          </span>
          <div className="flex -space-x-1.5 overflow-hidden">
            <Image
              width={20}
              height={20}
              unoptimized
              className="inline-block h-5 w-5 rounded-full object-cover shadow-xs"
              src={owner.avatar}
              alt={owner.name}
            />
          </div>
        </div>
      )}
    </div>
  );
}
