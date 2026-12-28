"use client";

import { MaterialSymbols } from "@/components/ui/material-symbols";
import { cn } from "@/lib/utils";

interface KPICardProps {
  title: string;
  value: string | number;
  icon: string;
  iconColor:
    "primary" | "secondary" | "tertiary" | "error" | "success" | "warning";
  trend?: {
    value: string;
    positive: boolean;
  };
  timeframe?: string;
  sparkline?: {
    points: { x: number; y: number }[];
    color: "primary" | "secondary" | "tertiary";
  };
  progress?: {
    value: number;
    color:
      "primary" | "secondary" | "tertiary" | "error" | "success" | "warning";
    label?: string;
  };
  className?: string;
}

export function KPICard({
  title,
  value,
  icon,
  iconColor,
  trend,
  timeframe,
  sparkline,
  progress,
  className,
}: KPICardProps) {
  const iconBgClass = {
    primary: "text-primary",
    success: "text-emerald-700",
    secondary: "text-violet-700",
    tertiary: "text-sky-700",
    warning: "text-amber-700",
    error: "text-destructive",
  }[iconColor];
  const trendColorClass = trend?.positive
    ? "text-success bg-success-container/20"
    : "text-error bg-error-container/20";
  const trendIcon = trend?.positive ? "trending_up" : "trending_down";

  return (
    <div
      className={cn(
        "bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col justify-between hover:shadow-md transition-all group",
        className,
      )}
    >
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider font-semibold">
            {title}
          </span>
          <div className="w-7 h-7 rounded-lg flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-colors">
            <MaterialSymbols
              name={icon}
              className={cn("text-[18px]", iconBgClass)}
            />
          </div>
        </div>
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-base sm:text-xl tabular-nums break-words text-on-surface font-bold tracking-tight">
            {value}
          </span>
          {trend && (
            <span
              className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full ${trendColorClass} font-label-sm text-label-sm`}
            >
              <MaterialSymbols name={trendIcon} className="text-[12px]" />
              {trend.value}
            </span>
          )}
        </div>
      </div>
      {sparkline && (
        <div className="mt-space-md pt-space-xs flex items-center justify-between">
          <span className="font-caption text-caption text-outline">
            {timeframe || "vs mês anterior"}
          </span>
          <Sparkline points={sparkline.points} color={sparkline.color} />
        </div>
      )}
      {progress && (
        <div className="mt-space-md pt-space-xs flex items-center justify-between">
          <span className="font-caption text-caption text-outline">
            {progress.label || "Meta"}
          </span>
          <div className="w-20 bg-surface-container-high h-2 rounded-full overflow-hidden">
            <div
              className={`bg-${progress.color} h-full rounded-full transition-all duration-500`}
              style={{ width: `${progress.value}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function Sparkline({
  points,
  color,
}: {
  points: { x: number; y: number }[];
  color: string;
}) {
  const path = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");
  const areaPath = `${path} V24 H${points[0].x} Z`;

  return (
    <svg className={`w-20 h-6 text-${color}`} fill="none" viewBox="0 0 80 24">
      <path
        d={path}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
      <path d={areaPath} fill="currentColor" fillOpacity="0.08" />
    </svg>
  );
}
