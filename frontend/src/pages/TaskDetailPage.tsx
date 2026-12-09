import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AlertCircle, ArrowLeft, RefreshCw, Trash2 } from "lucide-react";
import { ApiError } from "@/api/api.error";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { WorkspaceLayout } from "@/components/layout/WorkspaceLayout";
import { TaskFormDialog } from "@/modules/tasks/components/TaskFormDialog";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { useDeleteTask, useTask } from "@/modules/tasks/hooks/use-tasks";
import { useNotes } from "@/modules/notes/hooks/use-notes";
import { useUsers } from "@/modules/users/hooks/use-users";
import type { TaskStatus } from "@/modules/tasks/types/task.types";

const statusLabels: Record<TaskStatus, string> = { PENDING: "Pendente", IN_PROGRESS: "Em andamento", BLOCKED: "Bloqueada", COMPLETED: "Concluída", CANCELLED: "Cancelada" };
const statusStyles: Record<TaskStatus, string> = { PENDING: "border-warning/20 bg-warning/10 text-warning", IN_PROGRESS: "border-info/20 bg-info/10 text-info", BLOCKED: "border-destructive/20 bg-destructive/10 text-destructive", COMPLETED: "border-success/20 bg-success/10 text-success", CANCELLED: "border-border bg-muted text-muted-foreground" };
const dateLabel = (value: string | null) => value ? new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", year: "numeric" }).format(new Date(value)) : "Não definida";

export function TaskDetailPage() {
  const { taskId = "" } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const query = useTask(taskId);
  const notesQuery = useNotes({ entityTable: "tasks", entityId: taskId, page: 1, limit: 100 }, query.isSuccess);
  const removeMutation = useDeleteTask();
  const isAdmin = user?.role === "ADMIN";
  const usersQuery = useUsers({ page: 1, limit: 100 }, isAdmin);
  const users = isAdmin ? usersQuery.data?.users ?? [] : [];
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const task = query.data;
  const isCreator = task?.creatorId === user?.id;
  const canEdit = Boolean(task && (isCreator || task.assignedToId === user?.id));
  const canViewService = Boolean(task && (isAdmin || task.service.ownerId === user?.id || task.service.visibility.some(item => item.role === user?.role)));

  async function confirmDelete() {
    if (!task || !isCreator) return;
    try { await removeMutation.mutateAsync(task.id); navigate("/tasks", { replace: true }); }
    catch (cause) { setError(cause instanceof ApiError ? cause.message : "Não foi possível excluir a tarefa."); }
  }

  return <WorkspaceLayout title={task?.title ?? "Task details"} eyebrow="Tasks">
    <div className="space-y-5">
      <Link to="/tasks" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft className="size-4" />Voltar para Tasks</Link>
      {query.isPending ? <div className="space-y-4" role="status" aria-label="Carregando tarefa"><div className="h-7 w-1/3 animate-pulse rounded bg-muted" /><div className="h-48 animate-pulse rounded-xl border border-border bg-card" /></div>
      : query.isError || !task ? <section className="rounded-xl border border-border bg-card p-8 text-center"><AlertCircle className="mx-auto size-5 text-destructive" /><h1 className="mt-3 text-base font-semibold">Tarefa indisponível</h1><p className="mt-1 text-sm text-muted-foreground">{query.error instanceof ApiError ? query.error.message : "A tarefa não está disponível para sua conta ou não existe."}</p><Button variant="outline" size="sm" className="mt-4" onClick={() => void query.refetch()}><RefreshCw className="size-4" />Tentar novamente</Button></section>
      : <>
        <header className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0 space-y-3"><div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><Link to="/tasks" className="hover:text-foreground">Tasks</Link><span>/</span><span>Detalhes</span></div><h1 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">{task.title}</h1><span className={`inline-flex rounded-md border px-2 py-1 text-xs ${statusStyles[task.status]}`}>{statusLabels[task.status]}</span></div><div className="flex flex-wrap gap-2">{canEdit && <Button variant="outline" onClick={() => setFormOpen(true)}>Editar tarefa</Button>}{isCreator && <Button variant="destructive" onClick={() => setDeleteOpen(true)}><Trash2 className="size-4" />Excluir</Button>}</div></header>
        {message && <p role="status" className="rounded-lg border border-success/25 bg-success/5 px-4 py-3 text-sm text-success">{message}</p>}
        {error && <p role="alert" className="rounded-lg border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</p>}
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <section className="space-y-6 rounded-xl border border-border bg-card p-5 sm:p-6"><div className="space-y-2"><h2 className="text-sm font-semibold">Descrição</h2><p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{task.description}</p></div>{task.observations && <div className="space-y-2 border-t border-border pt-5"><h2 className="text-sm font-semibold">Observações</h2><p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{task.observations}</p></div>}</section>
          <aside className="h-fit space-y-4 rounded-xl border border-border bg-card p-5"><h2 className="text-sm font-semibold">Informações da tarefa</h2><dl className="space-y-4"><div><dt className="text-xs text-muted-foreground">Serviço</dt><dd className="mt-1 text-sm font-medium">{canViewService ? <Link to={"/services/" + task.service.id} className="text-primary underline-offset-4 hover:underline">{task.service.title}</Link> : <span className="text-muted-foreground">Serviço indisponível para seu perfil.</span>}</dd></div><div><dt className="text-xs text-muted-foreground">Criador</dt><dd className="mt-1 text-sm">{task.creator.name}</dd></div><div><dt className="text-xs text-muted-foreground">Responsável</dt><dd className="mt-1 text-sm">{task.assignedTo?.name ?? "Não atribuída"}</dd></div><div><dt className="text-xs text-muted-foreground">Data de entrega</dt><dd className="mt-1 text-sm">{dateLabel(task.deliveryDate)}</dd></div><div><dt className="text-xs text-muted-foreground">Criada em</dt><dd className="mt-1 text-sm">{dateLabel(task.createdAt)}</dd></div><div><dt className="text-xs text-muted-foreground">Atualizada em</dt><dd className="mt-1 text-sm">{dateLabel(task.updatedAt)}</dd></div></dl>{!canEdit && <p className="border-t border-border pt-3 text-xs leading-5 text-muted-foreground">Você pode visualizar esta tarefa, mas não é o criador nem o responsável. As permissões de edição são restritas a esses dois papéis.</p>}</aside>
        </div>
        <section className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2"><div><h2 className="text-base font-semibold">Anotações relacionadas</h2><p className="mt-1 text-xs text-muted-foreground">Notas vinculadas a esta tarefa. Somente o autor pode editá-las ou excluí-las.</p></div><span className="text-xs tabular-nums text-muted-foreground">{notesQuery.data?.pagination.total ?? 0} anotações</span></div>
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            {notesQuery.isPending ? <div className="space-y-3 p-5" role="status" aria-label="Carregando anotações"><div className="h-4 w-1/3 animate-pulse rounded bg-muted" /><div className="h-4 w-2/3 animate-pulse rounded bg-muted" /></div>
            : notesQuery.isError ? <div className="p-5 text-sm text-destructive">Não foi possível carregar as anotações relacionadas. <button type="button" className="underline underline-offset-4" onClick={() => void notesQuery.refetch()}>Tentar novamente</button></div>
            : !notesQuery.data?.notes.length ? <p className="p-5 text-sm text-muted-foreground">Nenhuma anotação relacionada disponível para sua conta.</p>
            : <ul className="divide-y divide-border">{notesQuery.data.notes.map(note => <li key={note.id} className="px-4 py-3.5"><Link to={"/notes/" + note.id} className="text-sm font-medium text-foreground underline-offset-4 hover:text-primary hover:underline">{note.title}</Link><p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">{note.content}</p><p className="mt-2 text-xs text-muted-foreground">Por {note.user.name} · Atualizada em {dateLabel(note.updatedAt)}</p></li>)}</ul>}
            {notesQuery.data && notesQuery.data.pagination.total > notesQuery.data.notes.length && <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground">Exibindo as primeiras {notesQuery.data.notes.length} anotações de {notesQuery.data.pagination.total}.</p>}
          </div>
        </section>
        <TaskFormDialog key={`edit-${task.id}-${formOpen}`} open={formOpen} onOpenChange={setFormOpen} task={task} services={[]} users={users} onSaved={setMessage} />
        <ConfirmDialog open={deleteOpen} onOpenChange={setDeleteOpen} title="Excluir tarefa" description={<>Excluir <strong>{task.title}</strong>? Esta ação não pode ser desfeita.</>} confirmLabel="Excluir tarefa" isPending={removeMutation.isPending} onConfirm={() => void confirmDelete()} />
      </>}
    </div>
  </WorkspaceLayout>;
}
