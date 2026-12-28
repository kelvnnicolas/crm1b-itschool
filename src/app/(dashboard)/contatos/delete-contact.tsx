"use client";
import { deleteContact } from "@/actions/contacts";
import { useTransition } from "react";

export function DeleteContact({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      className="text-destructive"
      disabled={pending}
      onClick={() => {
        if (confirm("Excluir este contato?"))
          start(async () => {
            const result = await deleteContact(id);
            if (result.error) alert(result.error);
          });
      }}
    >
      Excluir
    </button>
  );
}
