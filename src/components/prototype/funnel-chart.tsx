"use client";

import { MaterialSymbols } from "@/components/ui/material-symbols";
import { cn } from "@/lib/utils";

interface FunnelStage {
  label: string;
  count: number;
  percentage: number;
  color: "primary" | "secondary" | "tertiary" | "success" | "warning" | "error";
  conversion?: string;
}

interface FunnelChartProps {
  title: string;
  subtitle?: string;
  stages: FunnelStage[];
  footer?: {
    label: string;
    value: string;
    dropoff?: string;
  };
  className?: string;
}

export function FunnelChart({
  title,
  subtitle,
  stages,
  footer,
  className,
}: FunnelChartProps) {
  return (
    <div
      className={cn(
        "bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col justify-between",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap mb-space-md">
        <div>
          <h2 className="font-headline-sm text-headline-sm text-on-surface">
            {title}
          </h2>
          {subtitle && (
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {subtitle}
            </p>
          )}
        </div>
        <span className="font-caption text-caption px-2 py-0.5 rounded-full bg-surface-container text-outline uppercase font-semibold">
          Total
        </span>
      </div>
      <div className="flex flex-col gap-2.5 my-space-xs">
        {stages.map((stage, index) => (
          <FunnelStageComponent
            key={index}
            stage={stage}
            isLast={index === stages.length - 1}
          />
        ))}
      </div>
      {footer && (
        <div className="mt-space-md pt-space-sm bg-surface-container-low rounded-lg p-space-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MaterialSymbols
              name="verified"
              className="text-[18px] text-tertiary"
            />
            <span className="font-label-md text-label-md text-on-surface">
              {footer.label}:
            </span>
            <span className="font-label-md text-label-md text-on-surface font-bold">
              {footer.value}
            </span>
          </div>
          {footer.dropoff && (
            <span className="font-caption text-caption text-outline">
              {footer.dropoff}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function FunnelStageComponent({
  stage,
  isLast,
}: {
  stage: FunnelStage;
  isLast: boolean;
}) {
  const fill =
    stage.color === "success"
      ? "bg-emerald-600"
      : stage.color === "error"
        ? "bg-destructive"
        : "bg-primary";
  const colorOpacity = isLast ? 1 : 1 - (stage.percentage / 100) * 0.3;

  return (
    <div className="flex flex-col">
      <div className="flex justify-between items-center text-body-sm font-label-md mb-1">
        <span className="text-on-surface flex items-center gap-1.5">
          <span
            className={`w-2 h-2 rounded-full ${fill}`}
            style={{ opacity: colorOpacity }}
          />
          {stage.label}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-on-surface font-semibold">
            {stage.count.toLocaleString("pt-BR")}{" "}
            {stage.count === 1 ? "lead" : "leads"}
          </span>
          {stage.conversion && (
            <span className={`font-caption text-caption text-${stage.color}`}>
              {stage.conversion}
            </span>
          )}
        </div>
      </div>
      <div className="w-full bg-surface-container-low h-3 rounded-full overflow-hidden">
        <div
          className={`${fill} h-full rounded-full transition-all duration-500`}
          style={{ width: `${stage.percentage}%` }}
        />
      </div>
    </div>
  );
}
