import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, ChevronLeft, ChevronRight, Plus, RefreshCw, Search, ShieldCheck, X } from "lucide-react";
import { ApiError } from "@/api/api.error";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { WorkspaceLayout } from "@/components/layout/WorkspaceLayout";
import { ServiceFormDialog } from "@/modules/services/components/ServiceFormDialog";
import { ServiceVisibilityDialog } from "@/modules/services/components/ServiceVisibilityDialog";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { useDeleteService, useServices } from "@/modules/services/hooks/use-services";
import { useUsers } from "@/modules/users/hooks/use-users";
import type { Service, ServiceFilters, ServiceStatus } from "@/modules/services/types/service.types";
import type { UserRole } from "@/modules/auth/types/auth.types";

const statuses: { value: ServiceStatus | ""; label: string }[] = [
  { value: "", label: "Todos os status" }, { value: "PENDING", label: "Pendente" },
  { value: "IN_PROGRESS", label: "Em andamento" }, { value: "COMPLETED", label: "Concluído" }, { value: "CANCELLED", label: "Cancelado" },
];
const statusLabels: Record<ServiceStatus, string> = { PENDING: "Pendente", IN_PROGRESS: "Em andamento", COMPLETED: "Concluído", CANCELLED: "Cancelado" };
const statusStyles: Record<ServiceStatus, string> = {
  PENDING: "border-warning/20 bg-warning/10 text-warning", IN_PROGRESS: "border-info/20 bg-info/10 text-info",
  COMPLETED: "border-success/20 bg-success/10 text-success", CANCELLED: "border-border bg-muted text-muted-foreground",
};
const roleLabels: Record<UserRole, string> = { ADMIN: "Administrador", DEVELOPER: "Desenvolvedor", DESIGNER: "Designer", MARKETING: "Marketing", QA: "Qualidade", FINANCE: "Financeiro", SALES: "Comercial" };
const formatDate = (value: string) => new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));

export function ServicesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === "ADMIN";
  const [searchText, setSearchText] = useState("");
  const [statusDraft, setStatusDraft] = useState<ServiceStatus | "">("");
  const [ownerDraft, setOwnerDraft] = useState("");
  const [filters, setFilters] = useState<ServiceFilters>({ page: 1, limit: 20 });
  const [selected, setSelected] = useState<Service | null>(null);
  const [editing, setEditing] = useState<Service | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [visibilityOpen, setVisibilityOpen] = useState(false);
  const [deleting, setDeleting] = useState<Service | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const servicesQuery = useServices(filters);
  const usersQuery = useUsers({ page: 1, limit: 100 }, isAdmin);
  const deleteMutation = useDeleteService();
  const services = servicesQuery.data?.services ?? [];
  const pagination = servicesQuery.data?.pagination;

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: ServiceFilters = { page: 1, limit: filters.limit ?? 20 };
    if (searchText.trim()) next.title = searchText.trim();
    if (statusDraft) next.status = statusDraft;
    if (isAdmin && ownerDraft) next.ownerId = ownerDraft;
    setFilters(next); setMessage(null); setError(null);
  }
  function clearFilters() { setSearchText(""); setStatusDraft(""); setOwnerDraft(""); setFilters({ page: 1, limit: 20 }); }
  function openCreate() { setEditing(null); setFormOpen(true); setMessage(null); setError(null); }
  function openEdit(service: Service) { setEditing(service); setFormOpen(true); setSelected(null); }
  async function confirmDelete() {
    if (!deleting) return;
    try { await deleteMutation.mutateAsync(deleting.id); setDeleting(null); setSelected(null); setMessage("Serviço excluído. As tarefas vinculadas também foram removidas."); setError(null); }
    catch (cause) { setError(cause instanceof ApiError ? cause.message : "Não foi possível excluir o serviço."); }
  }
  const first = pagination?.total ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const last = pagination ? Math.min(pagination.page * pagination.limit, pagination.total) : 0;

  return <WorkspaceLayout title="Services">
    <section className="flex flex-col gap-4 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl space-y-2"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Operação</p><h1 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">Services</h1><p className="text-sm leading-6 text-muted-foreground">Consulte os serviços disponíveis para sua conta e acompanhe seus responsáveis e permissões.</p></div>
      {isAdmin && <Button onClick={openCreate}><Plus className="size-4" />New service</Button>}
    </section>
    {(message || error) && <div role={error ? "alert" : "status"} className={`flex items-start gap-2 rounded-lg border px-4 py-3 text-sm ${error ? "border-destructive/25 bg-destructive/5 text-destructive" : "border-success/25 bg-success/5 text-success"}`}><AlertCircle className="mt-0.5 size-4 shrink-0" /><p className="flex-1">{error ?? message}</p><button onClick={() => { setError(null); setMessage(null); }} aria-label="Dispensar mensagem"><X className="size-4" /></button></div>}
    <section className="overflow-hidden rounded-xl border border-border bg-card">
      <form onSubmit={applyFilters} className="grid gap-3 border-b border-border p-4 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1fr)_190px_220px_auto] lg:items-end">
        <div className="space-y-2"><label htmlFor="services-search" className="text-xs font-medium text-muted-foreground">Título do serviço</label><div className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><input id="services-search" value={searchText} onChange={e => setSearchText(e.target.value)} placeholder="Buscar por título" className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/30" /></div></div>
        <div className="space-y-2"><label htmlFor="services-status" className="text-xs font-medium text-muted-foreground">Status</label><select id="services-status" value={statusDraft} onChange={e => setStatusDraft(e.target.value as ServiceStatus | "")} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm">{statuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
        {isAdmin && <div className="space-y-2"><label htmlFor="services-owner" className="text-xs font-medium text-muted-foreground">Proprietário</label><select id="services-owner" value={ownerDraft} onChange={e => setOwnerDraft(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"><option value="">Todos os proprietários</option>{(usersQuery.data?.users ?? []).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>}
        <div className="flex gap-2"><Button type="submit" className="flex-1 lg:flex-none"><Search className="size-4" />Buscar</Button><Button type="button" variant="outline" onClick={clearFilters}>Limpar</Button></div>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 text-xs text-muted-foreground sm:px-5"><span>{pagination?.total ?? 0} serviços encontrados</span>{servicesQuery.isFetching && <span>Atualizando…</span>}</div>
      {servicesQuery.isPending ? <div className="divide-y divide-border" role="status" aria-label="Carregando serviços">{Array.from({ length: 5 }, (_, i) => <div key={i} className="flex gap-4 px-5 py-5"><div className="h-4 w-1/3 animate-pulse rounded bg-muted" /><div className="h-4 w-20 animate-pulse rounded bg-muted" /></div>)}</div>
      : servicesQuery.isError ? <div className="p-8 text-center"><p className="text-sm font-medium text-destructive">Não foi possível carregar os serviços.</p><p className="mt-1 text-sm text-muted-foreground">{servicesQuery.error instanceof ApiError ? servicesQuery.error.message : "Verifique a conexão e tente novamente."}</p><Button variant="outline" size="sm" className="mt-4" onClick={() => void servicesQuery.refetch()}><RefreshCw className="size-4" />Tentar novamente</Button></div>
      : services.length === 0 ? <div className="px-6 py-14 text-center"><p className="text-sm font-medium">{Object.keys(filters).some(k => !["page","limit"].includes(k)) ? "Nenhum serviço corresponde aos filtros." : "Nenhum serviço disponível."}</p><p className="mt-1 text-sm text-muted-foreground">Os resultados respeitam as permissões definidas para sua conta.</p>{Object.keys(filters).some(k => !["page","limit"].includes(k)) && <Button variant="outline" size="sm" className="mt-4" onClick={clearFilters}>Limpar filtros</Button>}</div>
      : <><div className="hidden overflow-x-auto md:block"><table className="w-full text-left text-sm"><thead className="bg-muted/30 text-xs text-muted-foreground"><tr><th className="px-5 py-3 font-medium">Serviço</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Proprietário</th><th className="px-4 py-3 font-medium">Visibilidade</th><th className="px-4 py-3 font-medium">Criado em</th></tr></thead><tbody className="divide-y divide-border">{services.map(service => <tr key={service.id} className="cursor-pointer transition-colors hover:bg-muted/25" onClick={() => setSelected(service)}><td className="max-w-md px-5 py-4"><button type="button" className="text-left outline-none focus-visible:underline" onClick={() => setSelected(service)}><span className="block font-medium text-foreground">{service.title}</span><span className="mt-1 block truncate text-xs text-muted-foreground">{service.description || "Sem descrição"}</span></button></td><td className="px-4 py-4"><span className={`inline-flex rounded-md border px-2 py-1 text-xs ${statusStyles[service.status]}`}>{statusLabels[service.status]}</span></td><td className="px-4 py-4 text-muted-foreground">{service.owner.name}</td><td className="px-4 py-4 text-muted-foreground">{service.visibility.length ? service.visibility.map(v => roleLabels[v.role]).join(", ") : "Privado"}</td><td className="px-4 py-4 text-xs text-muted-foreground">{formatDate(service.createdAt)}</td></tr>)}</tbody></table></div>
      <div className="divide-y divide-border md:hidden">{services.map(service => <button type="button" key={service.id} onClick={() => setSelected(service)} className="block w-full space-y-2 px-4 py-4 text-left hover:bg-muted/25"><div className="flex items-start justify-between gap-3"><span className="font-medium">{service.title}</span><span className={`shrink-0 rounded-md border px-2 py-1 text-xs ${statusStyles[service.status]}`}>{statusLabels[service.status]}</span></div><p className="line-clamp-2 text-xs text-muted-foreground">{service.description || "Sem descrição"}</p><p className="text-xs text-muted-foreground">{service.owner.name} · {service.visibility.length ? service.visibility.map(v => roleLabels[v.role]).join(", ") : "Privado"}</p></button>)}</div>
      <div className="flex flex-col gap-3 border-t border-border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"><p className="text-xs text-muted-foreground">Exibindo <span className="font-medium tabular-nums text-foreground">{first}–{last}</span> de <span className="font-medium tabular-nums text-foreground">{pagination?.total ?? 0}</span></p><div className="flex items-center justify-between gap-3 sm:justify-end"><span className="text-xs text-muted-foreground">Página {pagination?.page ?? 1} de {pagination?.totalPages ?? 1}</span><div className="flex gap-1"><Button type="button" variant="outline" size="icon" className="size-8" disabled={!pagination || pagination.page <= 1 || servicesQuery.isFetching} onClick={() => setFilters(c => ({ ...c, page: Math.max(1, (c.page ?? 1)-1) }))} aria-label="Página anterior"><ChevronLeft className="size-4" /></Button><Button type="button" variant="outline" size="icon" className="size-8" disabled={!pagination || pagination.page >= pagination.totalPages || servicesQuery.isFetching} onClick={() => setFilters(c => ({ ...c, page: (c.page ?? 1)+1 }))} aria-label="Próxima página"><ChevronRight className="size-4" /></Button></div></div></div></>}
    </section>
    <footer className="flex items-center gap-2 border-t border-border pt-5 text-xs text-muted-foreground"><ShieldCheck className="size-3.5 text-success" />A API determina quais serviços estão disponíveis para cada usuário.</footer>

    <Dialog open={Boolean(selected)} onOpenChange={open => { if (!open) setSelected(null); }}><DialogContent className="max-h-[min(90svh,760px)] overflow-y-auto"><DialogHeader><DialogTitle>{selected?.title}</DialogTitle><DialogDescription>Detalhes do serviço e papéis com acesso.</DialogDescription></DialogHeader>{selected && <div className="space-y-5"><div className="flex flex-wrap items-center gap-2"><span className={`rounded-md border px-2 py-1 text-xs ${statusStyles[selected.status]}`}>{statusLabels[selected.status]}</span><span className="text-xs text-muted-foreground">Criado em {formatDate(selected.createdAt)}</span></div><section className="space-y-2"><h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Descrição</h3><p className="whitespace-pre-wrap text-sm leading-6">{selected.description || "Nenhuma descrição informada."}</p></section><section className="space-y-2"><h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Proprietário</h3><p className="text-sm">{selected.owner.name}</p></section><section className="space-y-2"><h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Papéis autorizados</h3><div className="flex flex-wrap gap-2">{selected.visibility.length ? selected.visibility.map(v => <span key={v.role} className="rounded-md border border-border bg-muted/40 px-2 py-1 text-xs">{roleLabels[v.role]}</span>) : <span className="text-sm text-muted-foreground">Nenhum papel liberado (somente acessos diretos).</span>}</div></section><div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4"><Button variant="outline" onClick={() => { if (selected) navigate(`/services/${selected.id}`); }}>Abrir detalhes</Button>{selected.ownerId === user?.id && <Button variant="outline" onClick={() => setVisibilityOpen(true)}>Gerenciar visibilidade</Button>}{isAdmin && <><Button variant="outline" onClick={() => openEdit(selected)}>Editar</Button><Button variant="destructive" onClick={() => setDeleting(selected)}>Excluir</Button></>}</div></div>}</DialogContent></Dialog>
    <ServiceFormDialog key={`${formOpen ? "open" : "closed"}-${editing?.id ?? "new"}`} open={formOpen} onOpenChange={setFormOpen} service={editing} onSaved={setMessage} />
    <ServiceVisibilityDialog key={selected?.id ?? "no-service"} service={selected} open={visibilityOpen} onOpenChange={setVisibilityOpen} onSaved={updated => { setSelected(updated); setMessage("Visibilidade atualizada."); }} />
    <ConfirmDialog open={Boolean(deleting)} onOpenChange={open => { if (!open) setDeleting(null); }} title="Excluir serviço" description={<>Excluir <strong>{deleting?.title}</strong>? As tarefas vinculadas também serão removidas. Esta ação não pode ser desfeita.</>} confirmLabel="Excluir serviço" isPending={deleteMutation.isPending} onConfirm={() => void confirmDelete()} />
  </WorkspaceLayout>;
}
