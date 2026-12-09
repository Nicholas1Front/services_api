import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AlertCircle, ArrowLeft, RefreshCw, ShieldCheck, Trash2 } from "lucide-react";
import { ApiError } from "@/api/api.error";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { WorkspaceLayout } from "@/components/layout/WorkspaceLayout";
import { ServiceFormDialog } from "@/modules/services/components/ServiceFormDialog";
import { ServiceVisibilityDialog } from "@/modules/services/components/ServiceVisibilityDialog";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { useDeleteService, useService } from "@/modules/services/hooks/use-services";
import { useTasks } from "@/modules/tasks/hooks/use-tasks";
import { useNotes } from "@/modules/notes/hooks/use-notes";
import type { ServiceStatus } from "@/modules/services/types/service.types";
import type { UserRole } from "@/modules/auth/types/auth.types";

const statusLabels: Record<ServiceStatus, string> = { PENDING: "Pendente", IN_PROGRESS: "Em andamento", COMPLETED: "Concluído", CANCELLED: "Cancelado" };
const statusStyles: Record<ServiceStatus, string> = { PENDING: "border-warning/20 bg-warning/10 text-warning", IN_PROGRESS: "border-info/20 bg-info/10 text-info", COMPLETED: "border-success/20 bg-success/10 text-success", CANCELLED: "border-border bg-muted text-muted-foreground" };
const roleLabels: Record<UserRole, string> = { ADMIN: "Administrador", DEVELOPER: "Desenvolvedor", DESIGNER: "Designer", MARKETING: "Marketing", QA: "Qualidade", FINANCE: "Financeiro", SALES: "Comercial" };
const dateLabel = (value: string) => new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", year: "numeric" }).format(new Date(value));

export function ServiceDetailPage() {
  const { serviceId = "" } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const query = useService(serviceId);
  const tasksQuery = useTasks({ serviceId, page: 1, limit: 100 });
  const notesQuery = useNotes({ entityTable: "services", entityId: serviceId, page: 1, limit: 100 });
  const removeMutation = useDeleteService();
  const [formOpen, setFormOpen] = useState(false);
  const [visibilityOpen, setVisibilityOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const service = query.data;
  const isAdmin = user?.role === "ADMIN";
  const isOwner = service?.ownerId === user?.id;

  async function confirmDelete() {
    if (!service || !isAdmin) return;
    try { await removeMutation.mutateAsync(service.id); navigate("/services", { replace: true }); }
    catch (cause) { setError(cause instanceof ApiError ? cause.message : "Não foi possível excluir o serviço."); }
  }

  return <WorkspaceLayout title={service?.title ?? "Service details"} eyebrow="Services">
    <div className="space-y-5">
      <Link to="/services" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft className="size-4" />Voltar para Services</Link>
      {query.isPending ? <div className="space-y-4" role="status" aria-label="Carregando serviço"><div className="h-7 w-1/3 animate-pulse rounded bg-muted" /><div className="h-40 animate-pulse rounded-xl border border-border bg-card" /></div>
      : query.isError || !service ? <section className="rounded-xl border border-border bg-card p-8 text-center"><AlertCircle className="mx-auto size-5 text-destructive" /><h1 className="mt-3 text-base font-semibold">Serviço indisponível</h1><p className="mt-1 text-sm text-muted-foreground">{query.error instanceof ApiError ? query.error.message : "O serviço não está disponível para sua conta ou não existe."}</p><Button variant="outline" size="sm" className="mt-4" onClick={() => void query.refetch()}><RefreshCw className="size-4" />Tentar novamente</Button></section>
      : <>
        <header className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-3"><div className="flex flex-wrap items-center gap-2"><span className="text-xs text-muted-foreground">Services</span><span className="text-xs text-muted-foreground">/</span><span className="text-xs text-muted-foreground">Detalhes</span></div><h1 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">{service.title}</h1><span className={`inline-flex rounded-md border px-2 py-1 text-xs ${statusStyles[service.status]}`}>{statusLabels[service.status]}</span></div>
          <div className="flex flex-wrap gap-2">{isOwner && <Button variant="outline" onClick={() => setVisibilityOpen(true)}>Gerenciar visibilidade</Button>}{isAdmin && <><Button variant="outline" onClick={() => setFormOpen(true)}>Editar serviço</Button><Button variant="destructive" onClick={() => setDeleteOpen(true)}><Trash2 className="size-4" />Excluir</Button></>}</div>
        </header>
        {message && <p role="status" className="rounded-lg border border-success/25 bg-success/5 px-4 py-3 text-sm text-success">{message}</p>}
        {error && <p role="alert" className="rounded-lg border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</p>}
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <section className="space-y-6 rounded-xl border border-border bg-card p-5 sm:p-6">
            <div className="space-y-2"><h2 className="text-sm font-semibold">Descrição</h2><p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{service.description || "Nenhuma descrição informada."}</p></div>
            <div className="grid gap-4 border-t border-border pt-5 sm:grid-cols-2"><div><p className="text-xs text-muted-foreground">Proprietário</p><p className="mt-1 text-sm font-medium">{service.owner.name}</p></div><div><p className="text-xs text-muted-foreground">Criado em</p><p className="mt-1 text-sm font-medium">{dateLabel(service.createdAt)}</p></div><div><p className="text-xs text-muted-foreground">Última atualização</p><p className="mt-1 text-sm font-medium">{dateLabel(service.updatedAt)}</p></div><div><p className="text-xs text-muted-foreground">Identificador</p><p className="mt-1 break-all font-mono text-xs text-muted-foreground">{service.id}</p></div></div>
          </section>
          <aside className="h-fit space-y-4 rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2"><ShieldCheck className="size-4 text-muted-foreground" /><h2 className="text-sm font-semibold">Acesso ao serviço</h2></div>
            <p className="text-xs leading-5 text-muted-foreground">Usuários com um dos papéis abaixo podem visualizar o serviço. O proprietário mantém acesso direto.</p>
            <div className="space-y-2">{service.visibility.length ? service.visibility.map(item => <div key={item.role} className="rounded-lg border border-border bg-muted/20 px-3 py-2 text-sm">{roleLabels[item.role]}</div>) : <p className="rounded-lg border border-border bg-muted/20 px-3 py-3 text-sm text-muted-foreground">Nenhum papel liberado. Somente acessos diretos conseguem visualizar.</p>}</div>
            {isOwner ? <Button variant="outline" className="w-full" onClick={() => setVisibilityOpen(true)}>Editar papéis autorizados</Button> : <p className="text-xs leading-5 text-muted-foreground">Somente o proprietário pode alterar a visibilidade deste serviço.</p>}
          </aside>
        </div>
        <section className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2"><div><h2 className="text-base font-semibold">Tarefas vinculadas</h2><p className="mt-1 text-xs text-muted-foreground">Somente tarefas que sua conta tem autorização para visualizar.</p></div><span className="text-xs tabular-nums text-muted-foreground">{tasksQuery.data?.pagination.total ?? 0} tarefas</span></div>
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            {tasksQuery.isPending ? <div className="space-y-3 p-5" role="status" aria-label="Carregando tarefas"><div className="h-4 w-1/3 animate-pulse rounded bg-muted" /><div className="h-4 w-2/3 animate-pulse rounded bg-muted" /></div>
            : tasksQuery.isError ? <div className="p-5 text-sm text-destructive">Não foi possível carregar as tarefas vinculadas. <button type="button" className="underline underline-offset-4" onClick={() => void tasksQuery.refetch()}>Tentar novamente</button></div>
            : !tasksQuery.data?.tasks.length ? <p className="p-5 text-sm text-muted-foreground">Nenhuma tarefa vinculada disponível para sua conta.</p>
            : <ul className="divide-y divide-border">{tasksQuery.data.tasks.map(task => <li key={task.id}><Link to={"/tasks/" + task.id} className="flex flex-col gap-2 px-4 py-3.5 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between"><span className="min-w-0"><span className="block truncate text-sm font-medium text-foreground">{task.title}</span><span className="mt-1 block text-xs text-muted-foreground">Criada por {task.creator.name}{task.assignedTo ? " · Responsável: " + task.assignedTo.name : ""}{task.deliveryDate ? " · Entrega: " + dateLabel(task.deliveryDate) : ""}</span></span><span className="text-xs text-muted-foreground">{task.status === "PENDING" ? "Pendente" : task.status === "IN_PROGRESS" ? "Em andamento" : task.status === "BLOCKED" ? "Bloqueada" : task.status === "COMPLETED" ? "Concluída" : "Cancelada"}</span></Link></li>)}</ul>}
            {tasksQuery.data && tasksQuery.data.pagination.total > tasksQuery.data.tasks.length && <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground">Exibindo as primeiras {tasksQuery.data.tasks.length} tarefas de {tasksQuery.data.pagination.total}. Use a listagem de Tasks para consultar o restante.</p>}
          </div>
        </section>
        <section className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2"><div><h2 className="text-base font-semibold">Anotações relacionadas</h2><p className="mt-1 text-xs text-muted-foreground">Notas vinculadas a este serviço. A autoria continua definindo quem pode editá-las ou excluí-las.</p></div><span className="text-xs tabular-nums text-muted-foreground">{notesQuery.data?.pagination.total ?? 0} anotações</span></div>
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            {notesQuery.isPending ? <div className="space-y-3 p-5" role="status" aria-label="Carregando anotações"><div className="h-4 w-1/3 animate-pulse rounded bg-muted" /><div className="h-4 w-2/3 animate-pulse rounded bg-muted" /></div>
            : notesQuery.isError ? <div className="p-5 text-sm text-destructive">Não foi possível carregar as anotações relacionadas. <button type="button" className="underline underline-offset-4" onClick={() => void notesQuery.refetch()}>Tentar novamente</button></div>
            : !notesQuery.data?.notes.length ? <p className="p-5 text-sm text-muted-foreground">Nenhuma anotação relacionada disponível para sua conta.</p>
            : <ul className="divide-y divide-border">{notesQuery.data.notes.map(note => <li key={note.id} className="px-4 py-3.5"><Link to={"/notes/" + note.id} className="text-sm font-medium text-foreground underline-offset-4 hover:text-primary hover:underline">{note.title}</Link><p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">{note.content}</p><p className="mt-2 text-xs text-muted-foreground">Por {note.user.name} · Atualizada em {dateLabel(note.updatedAt)}</p></li>)}</ul>}
            {notesQuery.data && notesQuery.data.pagination.total > notesQuery.data.notes.length && <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground">Exibindo as primeiras {notesQuery.data.notes.length} anotações de {notesQuery.data.pagination.total}.</p>}
          </div>
        </section>
        <ServiceFormDialog key={`edit-${service.id}-${formOpen}`} open={formOpen} onOpenChange={setFormOpen} service={service} onSaved={setMessage} />
        <ServiceVisibilityDialog key={`visibility-${service.id}`} service={service} open={visibilityOpen} onOpenChange={setVisibilityOpen} onSaved={() => setMessage("Visibilidade atualizada.")} />
        <ConfirmDialog open={deleteOpen} onOpenChange={setDeleteOpen} title="Excluir serviço" description={<>Excluir <strong>{service.title}</strong>? As tarefas vinculadas também serão removidas. Esta ação não pode ser desfeita.</>} confirmLabel="Excluir serviço" isPending={removeMutation.isPending} onConfirm={() => void confirmDelete()} />
      </>}
    </div>
  </WorkspaceLayout>;
}
