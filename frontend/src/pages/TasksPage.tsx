import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ChevronLeft, ChevronRight, Plus, RefreshCw, Search, ShieldCheck, X } from "lucide-react";
import { ApiError } from "@/api/api.error";
import { Button } from "@/components/ui/button";
import { WorkspaceLayout } from "@/components/layout/WorkspaceLayout";
import { TaskFormDialog } from "@/modules/tasks/components/TaskFormDialog";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { useTasks } from "@/modules/tasks/hooks/use-tasks";
import { useServices } from "@/modules/services/hooks/use-services";
import { useUsers } from "@/modules/users/hooks/use-users";
import type { Task, TaskFilters, TaskStatus } from "@/modules/tasks/types/task.types";

const statuses: { value: TaskStatus | ""; label: string }[] = [
  { value: "", label: "Todos os status" }, { value: "PENDING", label: "Pendente" },
  { value: "IN_PROGRESS", label: "Em andamento" }, { value: "BLOCKED", label: "Bloqueada" },
  { value: "COMPLETED", label: "Concluída" }, { value: "CANCELLED", label: "Cancelada" },
];
const statusLabels: Record<TaskStatus, string> = { PENDING: "Pendente", IN_PROGRESS: "Em andamento", BLOCKED: "Bloqueada", COMPLETED: "Concluída", CANCELLED: "Cancelada" };
const statusStyles: Record<TaskStatus, string> = {
  PENDING: "border-warning/20 bg-warning/10 text-warning", IN_PROGRESS: "border-info/20 bg-info/10 text-info",
  BLOCKED: "border-destructive/20 bg-destructive/10 text-destructive", COMPLETED: "border-success/20 bg-success/10 text-success",
  CANCELLED: "border-border bg-muted text-muted-foreground",
};
const dateLabel = (value: string | null) => value ? new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value)) : "Sem data";

export function TasksPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === "ADMIN";
  const [searchText, setSearchText] = useState("");
  const [statusDraft, setStatusDraft] = useState<TaskStatus | "">("");
  const [serviceDraft, setServiceDraft] = useState("");
  const [assigneeDraft, setAssigneeDraft] = useState("");
  const [filters, setFilters] = useState<TaskFilters>({ page: 1, limit: 20 });
  const [formOpen, setFormOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const tasksQuery = useTasks(filters);
  const ownedServicesQuery = useServices({ ownerId: user?.id, page: 1, limit: 100 });
  const visibleServicesQuery = useServices({ page: 1, limit: 100 });
  const usersQuery = useUsers({ page: 1, limit: 100 }, isAdmin);
  const ownedServices = ownedServicesQuery.data?.services ?? [];
  const services = visibleServicesQuery.data?.services ?? [];
  const users = isAdmin ? usersQuery.data?.users ?? [] : [];
  const tasks = tasksQuery.data?.tasks ?? [];
  const pagination = tasksQuery.data?.pagination;
  const canCreate = ownedServices.length > 0;
  const canViewTaskService = (task: Task) => user?.role === "ADMIN" || task.service.ownerId === user?.id || task.service.visibility.some(item => item.role === user?.role);

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: TaskFilters = { page: 1, limit: filters.limit ?? 20 };
    if (searchText.trim()) next.title = searchText.trim();
    if (statusDraft) next.status = statusDraft;
    if (serviceDraft) next.serviceId = serviceDraft;
    if (assigneeDraft) next.assignedToId = assigneeDraft;
    setFilters(next); setMessage(null); setError(null);
  }
  function clearFilters() { setSearchText(""); setStatusDraft(""); setServiceDraft(""); setAssigneeDraft(""); setFilters({ page: 1, limit: 20 }); setMessage(null); setError(null); }
  const first = pagination?.total ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const last = pagination ? Math.min(pagination.page * pagination.limit, pagination.total) : 0;

  function openCreate() { setMessage(null); setError(null); setFormOpen(true); }

  return <WorkspaceLayout title="Tasks">
    <section className="flex flex-col gap-4 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between"><div className="max-w-2xl space-y-2"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Execução</p><h1 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">Tasks</h1><p className="text-sm leading-6 text-muted-foreground">Acompanhe tarefas e atualize o trabalho conforme sua relação com cada serviço.</p></div><Button onClick={openCreate} disabled={!canCreate}><Plus className="size-4" />New task</Button></section>
    {ownedServicesQuery.isError && <div role="alert" className="flex flex-col gap-3 rounded-lg border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm text-destructive sm:flex-row sm:items-center sm:justify-between"><span>Não foi possível verificar os serviços de sua propriedade. A criação de tarefas permanece indisponível até a consulta ser concluída.</span><Button type="button" variant="outline" size="sm" onClick={() => void ownedServicesQuery.refetch()}>Tentar novamente</Button></div>}
    {!ownedServicesQuery.isPending && !ownedServicesQuery.isError && !canCreate && <p className="rounded-lg border border-border bg-muted/20 px-4 py-3 text-sm text-muted-foreground">A criação de tarefas está disponível somente para proprietários de serviços. Nenhum serviço de sua propriedade foi encontrado.</p>}
    {(message || error) && <div role={error ? "alert" : "status"} className={`flex items-start gap-2 rounded-lg border px-4 py-3 text-sm ${error ? "border-destructive/25 bg-destructive/5 text-destructive" : "border-success/25 bg-success/5 text-success"}`}><AlertCircle className="mt-0.5 size-4 shrink-0" /><p className="flex-1">{error ?? message}</p><button onClick={() => { setError(null); setMessage(null); }} aria-label="Dispensar mensagem"><X className="size-4" /></button></div>}
    <section className="overflow-hidden rounded-xl border border-border bg-card">
      <form onSubmit={applyFilters} className="grid gap-3 border-b border-border bg-muted/10 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(200px,1fr)_170px_210px_210px_auto] lg:items-end">
        <div className="space-y-2"><label htmlFor="tasks-search" className="text-xs font-medium text-muted-foreground">Título da tarefa</label><div className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><input id="tasks-search" value={searchText} onChange={e => setSearchText(e.target.value)} placeholder="Buscar por título" className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/30" /></div></div>
        <div className="space-y-2"><label htmlFor="tasks-status" className="text-xs font-medium text-muted-foreground">Status</label><select id="tasks-status" value={statusDraft} onChange={e => setStatusDraft(e.target.value as TaskStatus | "")} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm">{statuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
        <div className="space-y-2"><label htmlFor="tasks-service" className="text-xs font-medium text-muted-foreground">Serviço</label><select id="tasks-service" value={serviceDraft} onChange={e => setServiceDraft(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"><option value="">Todos os serviços</option>{(services).map(s => <option key={s.id} value={s.id}>{s.title}</option>)}</select></div>
        <div className="space-y-2"><label htmlFor="tasks-assignee" className="text-xs font-medium text-muted-foreground">Responsável</label><select id="tasks-assignee" value={assigneeDraft} onChange={e => setAssigneeDraft(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"><option value="">Todos os responsáveis</option><option value={user?.id ?? ""}>Atribuídas a mim</option>{isAdmin && users.filter(u => u.id !== user?.id).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
        <div className="flex gap-2"><Button type="submit" className="flex-1 lg:flex-none"><Search className="size-4" />Buscar</Button><Button type="button" variant="outline" onClick={clearFilters}>Limpar</Button></div>
      </form>
      {(visibleServicesQuery.isError || (isAdmin && usersQuery.isError)) && <div role="alert" className="flex flex-col gap-2 border-b border-destructive/20 bg-destructive/5 px-4 py-3 text-xs text-destructive sm:flex-row sm:items-center sm:justify-between"><span>{visibleServicesQuery.isError && usersQuery.isError && isAdmin ? "Não foi possível carregar as opções de serviços e responsáveis dos filtros." : visibleServicesQuery.isError ? "Não foi possível carregar a lista de serviços para o filtro." : "Não foi possível carregar a lista de responsáveis para o filtro."} Os resultados podem estar incompletos.</span><div className="flex gap-2">{visibleServicesQuery.isError && <Button type="button" variant="outline" size="sm" onClick={() => void visibleServicesQuery.refetch()}>Recarregar serviços</Button>}{isAdmin && usersQuery.isError && <Button type="button" variant="outline" size="sm" onClick={() => void usersQuery.refetch()}>Recarregar responsáveis</Button>}</div></div>}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/10 px-4 py-3 text-xs text-muted-foreground sm:px-5"><span>{pagination?.total ?? 0} tarefas encontradas</span>{tasksQuery.isFetching && <span>Atualizando…</span>}</div>
      {tasksQuery.isPending ? <div className="divide-y divide-border" role="status" aria-label="Carregando tarefas">{Array.from({ length: 5 }, (_, i) => <div key={i} className="space-y-2 px-5 py-4"><div className="h-4 w-1/3 animate-pulse rounded bg-muted" /><div className="h-3 w-1/2 animate-pulse rounded bg-muted" /></div>)}</div>
      : tasksQuery.isError ? <div className="p-8 text-center"><p className="text-sm font-medium text-destructive">Não foi possível carregar as tarefas.</p><p className="mt-1 text-sm text-muted-foreground">{tasksQuery.error instanceof ApiError ? tasksQuery.error.message : "Verifique a conexão e tente novamente."}</p><Button variant="outline" size="sm" className="mt-4" onClick={() => void tasksQuery.refetch()}><RefreshCw className="size-4" />Tentar novamente</Button></div>
      : !tasks.length ? <div className="px-6 py-14 text-center"><p className="text-sm font-medium">{Object.keys(filters).some(k => !["page","limit"].includes(k)) ? "Nenhuma tarefa corresponde aos filtros." : "Nenhuma tarefa disponível."}</p><p className="mt-1 text-sm text-muted-foreground">A API considera a visibilidade da tarefa e também a do serviço relacionado.</p>{Object.keys(filters).some(k => !["page","limit"].includes(k)) && <Button variant="outline" size="sm" className="mt-4" onClick={clearFilters}>Limpar filtros</Button>}</div>
      : <><div className="hidden overflow-x-auto md:block"><table className="w-full text-left text-sm"><thead className="bg-muted/45 text-xs text-muted-foreground"><tr><th className="px-5 py-3 font-medium">Tarefa</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Responsável</th><th className="px-4 py-3 font-medium">Entrega</th><th className="px-4 py-3 font-medium">Atualizada</th></tr></thead><tbody className="divide-y divide-border">{tasks.map(task => <tr key={task.id} className="cursor-pointer hover:bg-muted/35" onClick={() => navigate(`/tasks/${task.id}`)}><td className="max-w-md px-5 py-4"><Link to={`/tasks/${task.id}`} onClick={event => event.stopPropagation()} className="block font-medium underline-offset-4 hover:text-primary hover:underline">{task.title}</Link><span className="mt-1 block truncate text-xs text-muted-foreground">{canViewTaskService(task) ? task.service.title : "Serviço indisponível"}</span></td><td className="px-4 py-4"><span className={`rounded-md border px-2 py-1 text-xs ${statusStyles[task.status]}`}>{statusLabels[task.status]}</span></td><td className="px-4 py-4 text-muted-foreground">{task.assignedTo?.name ?? "Não atribuída"}</td><td className="px-4 py-4 text-xs text-muted-foreground">{dateLabel(task.deliveryDate)}</td><td className="px-4 py-4 text-xs text-muted-foreground">{dateLabel(task.updatedAt)}</td></tr>)}</tbody></table></div><div className="divide-y divide-border md:hidden">{tasks.map(task => <button type="button" key={task.id} onClick={() => navigate(`/tasks/${task.id}`)} className="block w-full space-y-2 px-4 py-4 text-left hover:bg-muted/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"><div className="flex items-start justify-between gap-3"><span className="font-medium">{task.title}</span><span className={`shrink-0 rounded-md border px-2 py-1 text-xs ${statusStyles[task.status]}`}>{statusLabels[task.status]}</span></div><p className="text-xs text-muted-foreground">{canViewTaskService(task) ? task.service.title : "Serviço indisponível"} · {task.assignedTo?.name ?? "Não atribuída"} · {dateLabel(task.deliveryDate)}</p></button>)}</div><div className="flex flex-col gap-3 border-t border-border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"><p className="text-xs text-muted-foreground">Exibindo <span className="font-medium text-foreground tabular-nums">{first}–{last}</span> de <span className="font-medium text-foreground tabular-nums">{pagination?.total ?? 0}</span></p><div className="flex items-center justify-between gap-3 sm:justify-end"><span className="text-xs text-muted-foreground">Página {pagination?.page ?? 1} de {pagination?.totalPages ?? 1}</span><div className="flex gap-1"><Button variant="outline" size="icon" className="size-8" disabled={!pagination || pagination.page <= 1 || tasksQuery.isFetching} onClick={() => setFilters(c => ({ ...c, page: Math.max(1,(c.page ?? 1)-1) }))} aria-label="Página anterior"><ChevronLeft className="size-4" /></Button><Button variant="outline" size="icon" className="size-8" disabled={!pagination || pagination.page >= pagination.totalPages || tasksQuery.isFetching} onClick={() => setFilters(c => ({ ...c, page: (c.page ?? 1)+1 }))} aria-label="Próxima página"><ChevronRight className="size-4" /></Button></div></div></div></>}
    </section>
    <footer className="flex items-center gap-2 border-t border-border pt-5 text-xs text-muted-foreground"><ShieldCheck className="size-3.5 text-success" />Ser ADMIN concede visibilidade ampla, não permissão irrestrita de edição.</footer>
    <TaskFormDialog key={formOpen ? "open" : "closed"} open={formOpen} onOpenChange={setFormOpen} services={ownedServices} users={users} onSaved={message => { setMessage(message); setError(null); }} />
  </WorkspaceLayout>;
}
