"use client";
import { MobileSidebar } from "./mobile-sidebar";

export function Sidebar() {
  return (
    <aside className="hidden md:block w-56 shrink-0 border-r bg-card">
      <MobileSidebar />
    </aside>
  );
}
