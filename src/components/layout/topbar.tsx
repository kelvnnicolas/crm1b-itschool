"use client";

import { useState } from "react";
import { LogOut, Menu, Search } from "lucide-react";
import { logout } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import { MobileSidebar } from "./mobile-sidebar";

export function Topbar({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="flex h-16 items-center gap-3 border-b bg-card px-4 md:px-7">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger className="md:hidden" aria-label="Menu">
          <Menu />
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-64">
          <SheetTitle className="sr-only">Navegação</SheetTitle>
          <MobileSidebar onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
      <form
        action="/contatos"
        className="flex min-w-0 items-center gap-2 text-muted-foreground"
      >
        <Search size={17} />
        <input
          type="search"
          name="search"
          aria-label="Pesquisar contatos"
          className="min-w-0 text-sm py-2"
          placeholder="Pesquisar contatos"
        />
      </form>
      <span className="ml-auto text-sm font-medium truncate hidden sm:block">
        {name}
      </span>
      <form action={logout} className="ml-auto sm:ml-0">
        <Button type="submit" size="sm" variant="outline">
          <LogOut />
          Sair
        </Button>
      </form>
    </header>
  );
}
