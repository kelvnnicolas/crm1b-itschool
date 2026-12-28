"use client";

import { MaterialSymbols } from "@/components/ui/material-symbols";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  role: string;
  status:
    | "Cliente Ativo"
    | "Oportunidade Quente"
    | "Lead Qualificado"
    | "Matriculado"
    | "Em Negociação"
    | "Inativo";
  segment: string;
  owner: {
    name: string;
    avatar?: string;
    initials: string;
  };
  lastActivity: {
    type: "email" | "call" | "meeting" | "note";
    description: string;
    time: string;
  };
  pipelineValue: number;
}

interface ContactTableProps {
  contacts: Contact[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
  search: string;
  onSearch: (search: string) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  onBulkAction: (action: string, contactIds: string[]) => void;
  onOpenDrawer: (contact?: Contact) => void;
  className?: string;
}

type Density = "compact" | "standard" | "comfortable";

const statusConfig = {
  "Cliente Ativo": {
    bg: "bg-surface-container",
    color: "text-primary",
    dot: "bg-primary",
  },
  "Oportunidade Quente": {
    bg: "bg-surface-container-highest",
    color: "text-primary",
    dot: "bg-primary-container",
  },
  "Lead Qualificado": {
    bg: "bg-secondary-fixed",
    color: "text-on-secondary-fixed-variant",
    dot: "bg-secondary",
  },
  Matriculado: {
    bg: "bg-tertiary-fixed",
    color: "text-on-tertiary-fixed-variant",
    dot: "bg-tertiary",
  },
  "Em Negociação": {
    bg: "bg-surface-container-high",
    color: "text-on-surface-variant",
    dot: "bg-outline",
  },
  Inativo: {
    bg: "bg-surface-container-low",
    color: "text-outline",
    dot: "bg-outline-variant",
  },
};

const densityClasses = {
  compact: "py-1.5",
  standard: "py-2.5",
  comfortable: "py-4",
};

export function ContactTable({
  contacts,
  totalCount,
  totalPages,
  currentPage,
  search,
  onSearch,
  onPageChange,
  onPageSizeChange,
  onBulkAction,
  onOpenDrawer,
  className,
}: ContactTableProps) {
  const [density, setDensity] = useState<Density>("standard");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [sortConfig, setSortConfig] = useState<{
    key: string;
    direction: "asc" | "desc";
  } | null>(null);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(contacts.map((c) => c.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    setSelectedIds((prev) =>
      checked ? [...prev, id] : prev.filter((x) => x !== id),
    );
  };

  const handleSort = (key: string) => {
    setSortConfig((prev) => ({
      key,
      direction: prev?.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  return (
    <div
      className={cn(
        "bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col",
        className,
      )}
    >
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md p-space-md">
        <div className="relative flex-1 max-w-md">
          <MaterialSymbols
            name="search"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]"
          />
          <input
            className="w-full pl-9 pr-4 py-2 bg-surface-container-low rounded-lg font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-container-lowest focus:shadow-sm transition-all"
            placeholder="Buscar por nome, e-mail, empresa ou CPF/CNPJ..."
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            type="text"
          />
        </div>
        <div className="flex items-center gap-space-sm self-end lg:self-auto">
          <div className="flex items-center bg-surface-container-low p-0.5 rounded-lg">
            <button
              className={cn(
                "px-2 py-1 rounded font-caption text-caption transition-colors flex items-center gap-1",
                density === "compact"
                  ? "bg-surface-container-lowest text-on-surface shadow-sm font-semibold"
                  : "text-outline hover:text-on-surface",
              )}
              onClick={() => setDensity("compact")}
            >
              <MaterialSymbols name="density_small" className="text-[14px]" />
              <span>Compacto</span>
            </button>
            <button
              className={cn(
                "px-2 py-1 rounded font-caption text-caption transition-colors flex items-center gap-1",
                density === "standard"
                  ? "bg-surface-container-lowest text-on-surface shadow-sm font-semibold"
                  : "text-outline hover:text-on-surface",
              )}
              onClick={() => setDensity("standard")}
            >
              <MaterialSymbols name="density_medium" className="text-[14px]" />
              <span>Padrão</span>
            </button>
            <button
              className={cn(
                "px-2 py-1 rounded font-caption text-caption transition-colors flex items-center gap-1",
                density === "comfortable"
                  ? "bg-surface-container-lowest text-on-surface shadow-sm font-semibold"
                  : "text-outline hover:text-on-surface",
              )}
              onClick={() => setDensity("comfortable")}
            >
              <MaterialSymbols name="density_large" className="text-[14px]" />
              <span>Confortável</span>
            </button>
          </div>
          <span className="font-caption text-caption text-outline pl-2">
            Mostrando 1-{contacts.length} de {totalCount} contatos
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="px-space-md pb-space-md flex items-center gap-space-xs flex-wrap border-b border-outline-variant/20">
        <span className="font-caption text-caption uppercase text-outline tracking-wider font-semibold mr-1 flex items-center gap-1">
          <MaterialSymbols name="tune" className="text-[14px]" />
          Filtros:
        </span>
        <FilterPill
          label="Status"
          value="Todos"
          options={[
            "Todos",
            "Cliente Ativo",
            "Oportunidade Quente",
            "Lead Qualificado",
            "Matriculado",
            "Em Negociação",
            "Inativo",
          ]}
        />
        <FilterPill
          label="Empresa"
          value="Todas"
          options={[
            "Todas",
            "Hospital & Saúde Vida",
            "Nexus Inovação",
            "Varejo Global",
            "Fintech Aurora",
          ]}
        />
        <FilterPill
          label="Responsável"
          value="Gabriel V. (2)"
          options={["Todos", "Gabriel V.", "Mariana C.", "Rafael Lima"]}
          active
        />
        <FilterPill
          label="Segmento"
          value="Turma Tech & Corp"
          options={["Todos", "Turma Tech", "Corporativo", "Educação"]}
        />
        <FilterPill
          label="Tags"
          value="VIP, Decisor"
          options={["VIP", "Decisor", "Aluno 2025"]}
        />
        <button className="font-caption text-caption text-primary hover:underline ml-2">
          Limpar filtros
        </button>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between bg-primary-fixed/60 px-space-md py-2 rounded-xl">
          <div className="flex items-center gap-space-sm">
            <input
              checked
              className="w-4 h-4 rounded text-primary focus:ring-0 cursor-pointer"
              type="checkbox"
            />
            <span className="font-label-md text-label-md text-on-primary-fixed font-semibold">
              {selectedIds.length} contatos selecionados
            </span>
            <span className="font-caption text-caption text-on-primary-fixed-variant">
              (Primeiros contatos)
            </span>
          </div>
          <div className="flex items-center gap-space-xs flex-wrap">
            <BulkActionButton
              icon="mail"
              label="Enviar E-mail"
              color="primary"
              onClick={() => onBulkAction("email", selectedIds)}
            />
            <BulkActionButton
              icon="assignment_ind"
              label="Alterar Responsável"
              color="secondary"
              onClick={() => onBulkAction("owner", selectedIds)}
            />
            <BulkActionButton
              icon="label"
              label="Atribuir Tag"
              color="tertiary"
              onClick={() => onBulkAction("tag", selectedIds)}
            />
            <BulkActionButton
              icon="download"
              label="Exportar"
              color="outline"
              onClick={() => onBulkAction("export", selectedIds)}
            />
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left font-body-md text-body-md border-collapse">
          <thead>
            <tr className="bg-surface-container-low text-outline font-label-sm text-label-sm uppercase tracking-wider">
              <th
                className={cn("py-3 px-space-md w-10", densityClasses[density])}
              >
                <input
                  checked={
                    selectedIds.length === contacts.length &&
                    contacts.length > 0
                  }
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  className="w-4 h-4 rounded text-primary focus:ring-0 cursor-pointer"
                  type="checkbox"
                />
              </th>
              <th
                className={cn(
                  "py-3 px-space-md cursor-pointer",
                  densityClasses[density],
                )}
                onClick={() => handleSort("name")}
              >
                Nome & Cargo{" "}
                {sortConfig?.key === "name" &&
                  (sortConfig.direction === "asc" ? "↑" : "↓")}
              </th>
              <th
                className={cn(
                  "py-3 px-space-md cursor-pointer",
                  densityClasses[density],
                )}
                onClick={() => handleSort("company")}
              >
                Empresa / Organização{" "}
                {sortConfig?.key === "company" &&
                  (sortConfig.direction === "asc" ? "↑" : "↓")}
              </th>
              <th className={cn("py-3 px-space-md", densityClasses[density])}>
                Status
              </th>
              <th className={cn("py-3 px-space-md", densityClasses[density])}>
                Segmento / Domínio
              </th>
              <th className={cn("py-3 px-space-md", densityClasses[density])}>
                Responsável
              </th>
              <th className={cn("py-3 px-space-md", densityClasses[density])}>
                Última Atividade
              </th>
              <th
                className={cn(
                  "py-3 px-space-md text-right cursor-pointer",
                  densityClasses[density],
                )}
                onClick={() => handleSort("pipelineValue")}
              >
                Valor em Pipeline{" "}
                {sortConfig?.key === "pipelineValue" &&
                  (sortConfig.direction === "asc" ? "↑" : "↓")}
              </th>
              <th
                className={cn(
                  "py-3 px-space-md w-12 text-center",
                  densityClasses[density],
                )}
              >
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="divide-y-0 text-on-surface">
            {contacts.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-8">
                  <p className="text-muted-foreground">
                    {search
                      ? "Nenhum contato encontrado com esse termo"
                      : "Nenhum contato cadastrado"}
                  </p>
                </td>
              </tr>
            ) : (
              contacts.map((contact) => (
                <ContactRow
                  key={contact.id}
                  contact={contact}
                  density={density}
                  selected={selectedIds.includes(contact.id)}
                  onSelect={handleSelectOne}
                  onOpenDrawer={onOpenDrawer}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="p-space-md bg-surface-container-lowest flex flex-col sm:flex-row items-center justify-between gap-space-md">
        <div className="flex items-center gap-space-md">
          <span className="font-caption text-caption text-outline">
            Página {currentPage} de {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="font-caption text-caption text-outline">
              Itens por página:
            </span>
            <select
              className="bg-surface-container-low text-on-surface font-caption text-caption rounded px-2 py-1 focus:outline-none cursor-pointer"
              disabled={!onPageSizeChange}
              onChange={(e) => onPageSizeChange?.(Number(e.target.value))}
            >
              <option>15</option>
              <option>30</option>
              <option>50</option>
              <option>100</option>
            </select>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            className="px-2 py-1 rounded text-outline hover:text-on-surface font-caption text-caption flex items-center gap-0.5"
            disabled={currentPage === 1}
            onClick={() => onPageChange(currentPage - 1)}
          >
            <MaterialSymbols name="chevron_left" className="text-[14px]" />
            Anterior
          </button>
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map(
            (page) => (
              <button
                key={page}
                className={cn(
                  "w-6 h-6 rounded font-caption text-caption flex items-center justify-center",
                  page === currentPage
                    ? "bg-primary text-on-primary font-semibold"
                    : "hover:bg-surface-container text-on-surface",
                )}
                onClick={() => onPageChange(page)}
              >
                {page}
              </button>
            ),
          )}
          {totalPages > 5 && (
            <span className="text-outline px-1 font-caption text-caption">
              …
            </span>
          )}
          {totalPages > 5 && (
            <button
              className="w-6 h-6 rounded hover:bg-surface-container font-caption text-caption text-on-surface flex items-center justify-center"
              onClick={() => onPageChange(totalPages)}
            >
              {totalPages}
            </button>
          )}
          <button
            className="px-2 py-1 rounded text-outline hover:text-on-surface font-caption text-caption flex items-center gap-0.5"
            disabled={currentPage === totalPages}
            onClick={() => onPageChange(currentPage + 1)}
          >
            Próxima{" "}
            <MaterialSymbols name="chevron_right" className="text-[14px]" />
          </button>
        </div>
      </div>
    </div>
  );
}

function FilterPill({
  label,
  value,
  options,
  active = false,
}: {
  label: string;
  value: string;
  options: string[];
  active?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        className={cn(
          "flex items-center gap-1 px-2.5 py-1 rounded-full font-label-sm text-label-sm transition-colors cursor-pointer",
          active
            ? "bg-primary-fixed text-on-primary-fixed hover:bg-primary-fixed-dim"
            : "bg-surface-container-low text-on-surface hover:bg-surface-container",
        )}
        onClick={() => setOpen(!open)}
      >
        <span className="text-outline">{label}:</span>
        <span className="font-semibold">{value}</span>
        <MaterialSymbols
          name="arrow_drop_down"
          className="text-[14px] text-outline"
        />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 bg-surface-container-lowest rounded-lg shadow-lg border border-outline-variant py-1 min-w-[150px] z-10">
          {options.map((opt) => (
            <button
              key={opt}
              className="w-full px-3 py-2 text-left font-body-sm text-body-sm text-on-surface hover:bg-surface-container-low"
              onClick={() => setOpen(false)}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function BulkActionButton({
  icon,
  label,
  color,
  onClick,
}: {
  icon: string;
  label: string;
  color: string;
  onClick: () => void;
}) {
  const colorClasses = {
    primary: "text-primary",
    secondary: "text-secondary",
    tertiary: "text-tertiary",
    outline: "text-outline",
  };

  return (
    <button
      className={cn(
        "h-7 px-2.5 bg-surface-container-lowest text-on-surface hover:bg-surface-container font-label-sm text-label-sm rounded-lg flex items-center gap-1 shadow-sm transition-all",
        colorClasses[color as keyof typeof colorClasses] || "",
      )}
      onClick={onClick}
    >
      <MaterialSymbols name={icon} className="text-[14px]" />
      <span>{label}</span>
    </button>
  );
}

function ContactRow({
  contact,
  density,
  selected,
  onSelect,
  onOpenDrawer,
}: {
  contact: Contact;
  density: Density;
  selected: boolean;
  onSelect: (id: string, checked: boolean) => void;
  onOpenDrawer: (contact?: Contact) => void;
}) {
  const status = statusConfig[contact.status];
  const rowClass = cn(
    "hover:bg-surface-container-high transition-colors cursor-pointer group",
    selected && "bg-surface-container-low/40",
  );

  return (
    <tr className={cn(rowClass, densityClasses[density])}>
      <td className="px-space-md">
        <input
          checked={selected}
          onChange={(e) => onSelect(contact.id, e.target.checked)}
          className="w-4 h-4 rounded text-primary focus:ring-0 cursor-pointer"
          type="checkbox"
        />
      </td>
      <td className="px-space-md">
        <div className="flex items-center gap-space-sm">
          <div className="w-8 h-8 rounded-full bg-secondary-fixed text-on-secondary-fixed font-bold font-label-md text-label-md flex items-center justify-center shrink-0">
            {contact.owner.initials}
          </div>
          <div className="flex flex-col min-w-0">
            <span
              className="font-label-md text-label-md text-on-surface font-semibold group-hover:text-primary transition-colors truncate"
              onClick={() => onOpenDrawer(contact)}
            >
              {contact.name}
            </span>
            <span className="font-caption text-caption text-outline truncate">
              {contact.role} • {contact.email}
            </span>
          </div>
        </div>
      </td>
      <td className="px-space-md">
        <div className="flex items-center gap-1.5 font-label-md text-label-md">
          <MaterialSymbols
            name="apartment"
            className="text-[16px] text-outline"
          />
          <span className="font-semibold text-on-surface truncate">
            {contact.company}
          </span>
        </div>
      </td>
      <td className="px-space-md">
        <span
          className={cn(
            "inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-caption text-caption font-semibold",
            status.bg,
            status.color,
          )}
        >
          <span className={cn("w-1.5 h-1.5 rounded-full", status.dot)} />
          {contact.status}
        </span>
      </td>
      <td className="px-space-md">
        <div className="flex flex-col">
          <span className="font-label-sm text-label-sm text-on-surface">
            {contact.segment}
          </span>
          <span className="font-caption text-caption text-outline">
            {contact.role}
          </span>
        </div>
      </td>
      <td className="px-space-md">
        <div className="flex items-center gap-1.5">
          {contact.owner.avatar ? (
            <Image
              width={20}
              height={20}
              unoptimized
              className="w-5 h-5 rounded-full object-cover shrink-0"
              src={contact.owner.avatar}
              alt={contact.owner.name}
            />
          ) : (
            <div className="w-5 h-5 rounded-full bg-surface-container-highest text-[10px] font-bold flex items-center justify-center text-primary">
              {contact.owner.initials}
            </div>
          )}
          <span className="font-body-sm text-body-sm text-on-surface truncate">
            {contact.owner.name}
          </span>
        </div>
      </td>
      <td className="px-space-md">
        <div className="flex flex-col">
          <span
            className={cn(
              "font-label-sm text-label-sm text-on-surface flex items-center gap-1",
              contact.lastActivity.type === "email" && "text-primary",
              contact.lastActivity.type === "call" && "text-secondary",
              contact.lastActivity.type === "meeting" && "text-tertiary",
              contact.lastActivity.type === "note" && "text-error",
            )}
          >
            <MaterialSymbols
              name={
                contact.lastActivity.type === "email"
                  ? "send"
                  : contact.lastActivity.type === "call"
                    ? "call"
                    : contact.lastActivity.type === "meeting"
                      ? "event"
                      : "note"
              }
              className="text-[14px]"
            />
            {contact.lastActivity.description}
          </span>
          <span className="font-caption text-caption text-outline">
            {contact.lastActivity.time}
          </span>
        </div>
      </td>
      <td className="px-space-md text-right font-label-md text-label-md font-semibold text-on-surface">
        {contact.pipelineValue > 0
          ? `R$ ${contact.pipelineValue.toLocaleString("pt-BR")}`
          : "R$ 0"}
      </td>
      <td className="px-space-md text-center">
        <button
          className="p-1 text-outline hover:text-on-surface rounded hover:bg-surface-container transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            onOpenDrawer(contact);
          }}
        >
          <MaterialSymbols name="more_vert" className="text-[18px]" />
        </button>
      </td>
    </tr>
  );
}
