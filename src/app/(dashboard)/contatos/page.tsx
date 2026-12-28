import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getContacts } from "@/actions/contacts";
import { DeleteContact } from "./delete-contact";

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string }>;
}) {
  const { search = "", page = "1" } = await searchParams;
  const current = Math.max(1, parseInt(page, 10) || 1);
  const { contacts, totalPages, totalCount } = await getContacts(
    search,
    current,
  );
  const url = (n: number) =>
    "/contatos?search=" + encodeURIComponent(search) + "&page=" + n;
  return (
    <div className="space-y-5">
      <header className="flex flex-wrap gap-3 items-center justify-between">
        <h1 className="text-2xl font-bold">Contatos</h1>
        <Button asChild>
          <Link href="/contatos/novo">Novo contato</Link>
        </Button>
      </header>
      <form className="flex gap-2">
        <input
          className="bg-card px-3 border rounded-md min-w-0 w-96 text-sm"
          type="search"
          name="search"
          aria-label="Filtrar contatos"
          placeholder="Nome, e-mail, telefone ou empresa"
          defaultValue={search}
        />
        <Button variant="outline">Buscar</Button>
      </form>
      <div className="overflow-x-auto bg-card rounded-xl shadow-sm">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="text-muted-foreground">
            <tr>
              {["Nome", "E-mail", "Telefone", "Empresa", "Ações"].map((h) => (
                <th className="p-4" key={h}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {contacts.map((c) => (
              <tr key={c.id} className="border-t hover:bg-muted/40">
                <td className="p-4 font-semibold">
                  <Link
                    className="hover:underline"
                    href={"/contatos/" + c.id + "/editar"}
                  >
                    {c.name}
                  </Link>
                </td>
                <td className="p-4">
                  {c.email ? <a href={"mailto:" + c.email}>{c.email}</a> : "—"}
                </td>
                <td className="p-4">
                  {c.phone ? <a href={"tel:" + c.phone}>{c.phone}</a> : "—"}
                </td>
                <td className="p-4">{c.company || "—"}</td>
                <td className="p-4 space-x-4">
                  <Link
                    className="text-primary"
                    href={"/contatos/" + c.id + "/editar"}
                  >
                    Editar
                  </Link>
                  <DeleteContact id={c.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!contacts.length && (
          <p className="p-6 text-muted-foreground">
            Nenhum contato encontrado.
          </p>
        )}
      </div>
      <div className="flex items-center gap-4 text-sm">
        <span>
          {totalCount} {totalCount === 1 ? "contato" : "contatos"}
        </span>
        {current > 1 && (
          <Link className="text-primary" href={url(current - 1)}>
            Anterior
          </Link>
        )}
        {current < totalPages && (
          <Link className="text-primary" href={url(current + 1)}>
            Próxima
          </Link>
        )}
      </div>
    </div>
  );
}
