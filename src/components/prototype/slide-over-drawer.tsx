"use client";

import { MaterialSymbols } from "@/components/ui/material-symbols";
import { cn } from "@/lib/utils";
import { useEffect, useRef } from "react";

interface SlideOverDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  value?: string;
  probability?: number;
  stage: string;
  dealId?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export function SlideOverDrawer({
  isOpen,
  onClose,
  title,
  subtitle,
  value,
  probability,
  stage,
  dealId,
  children,
  actions,
  className,
}: SlideOverDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-on-background/40 backdrop-blur-sm z-50 transition-opacity duration-300"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        ref={drawerRef}
        className={cn(
          "fixed top-0 right-0 h-full w-[380px] max-w-full bg-surface-container-lowest z-50 shadow-2xl flex flex-col p-space-md transition-all duration-300",
          className
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
      >
        <div className="flex items-center justify-between pb-space-sm mb-space-sm border-b border-surface-container-high">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-caption text-caption font-bold uppercase tracking-wider">
              Etapa: {stage}
            </span>
            {dealId && <span className="font-caption text-caption text-outline">ID {dealId}</span>}
          </div>
          <button
            className="w-7 h-7 rounded-lg bg-surface-container-low hover:bg-surface-container text-outline hover:text-on-surface flex items-center justify-center transition-colors"
            onClick={onClose}
            aria-label="Fechar drawer"
          >
            <MaterialSymbols name="close" className="text-[18px]" />
          </button>
        </div>

        <div className="flex flex-col h-full overflow-y-auto">
          <div className="flex flex-col gap-1 mb-space-md">
            <h3 id="drawer-title" className="font-headline-md text-headline-md text-on-surface font-bold leading-tight">
              {title}
            </h3>
            {subtitle && (
              <div className="flex items-baseline justify-between mt-1">
                <div className="flex items-baseline gap-1">
                  {value && <span className="font-headline-xl text-headline-xl text-primary font-black">{value}</span>}
                  {probability !== undefined && (
                    <span className="font-caption text-caption text-outline">/ano</span>
                  )}
                </div>
                {probability !== undefined && (
                  <div className="flex items-center gap-1 px-2 py-1 rounded bg-surface-container-highest text-primary font-label-sm text-label-sm font-bold">
                    <MaterialSymbols name="insights" className="text-[14px]" />
                    Probabilidade {probability}%
                  </div>
                )}
              </div>
            )}
          </div>

          {actions && (
            <div className="grid grid-cols-2 gap-2 mb-space-md">
              {actions}
            </div>
          )}

          <div>{children}</div>

          <div className="mt-space-md pt-space-xs">
            <div className="relative flex items-center">
              <input
                className="w-full pl-3 pr-8 py-2 text-body-sm font-body-sm bg-surface-container-low rounded-lg text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-container transition-all"
                placeholder="Adicionar nota rápida... (Enter)"
                type="text"
              />
              <button className="absolute right-2 text-outline hover:text-primary">
                <MaterialSymbols name="send" className="text-[18px]" />
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}