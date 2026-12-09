import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ChevronLeft, ChevronRight, ChevronDown, Plus, RefreshCw, Search, ShieldCheck, X } from "lucide-react";
import { ApiError } from "@/api/api.error";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { WorkspaceLayout } from "@/components/layout/WorkspaceLayout";
import { NoteFormDialog } from "@/modules/notes/components/NoteFormDialog";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { useDeleteNote, useNotes } from "@/modules/notes/hooks/use-notes";
import { useServices } from "@/modules/services/hooks/use-services";
import { useTasks } from "@/modules/tasks/hooks/use-tasks";
import { useUsers } from "@/modules/users/hooks/use-users";
import type { Note, NoteEntity, NoteFilters } from "@/modules/notes/types/note.types";

const entityLabels: Record<NoteEntity, string> = { users: "Usuário", services: "Serviço", tasks: "Tarefa" };
const formatDate = (value: string) => new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value));

export function NotesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const [searchText, setSearchText] = useState("");
  const [entityDraft, setEntityDraft] = useState<NoteEntity | "">("");
  const [authorDraft, setAuthorDraft] = useState("");
  const [filters, setFilters] = useState<NoteFilters>({ page: 1, limit: 20 });
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const [editing, setEditing] = useState<Note | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Note | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const notesQuery = useNotes(filters);
  const deleteMutation = useDeleteNote();
  const servicesQuery = useServices({ page: 1, limit: 100 });
  const tasksQuery = useTasks({ page: 1, limit: 100 });
  const usersQuery = useUsers({ page: 1, limit: 100 }, isAdmin);
  const services = servicesQuery.data?.services ?? [];
  const tasks = tasksQuery.data?.tasks ?? [];
  const users = isAdmin ? usersQuery.data?.users ?? [] : [];
  const notes = notesQuery.data?.notes ?? [];
  const pagination = notesQuery.data?.pagination;
  const busyRefs = servicesQuery.isPending || tasksQuery.isPending || (isAdmin && usersQuery.isPending);
  const refsError = servicesQuery.isError || tasksQuery.isError || (isAdmin && usersQuery.isError);
  const referenceLabel = (note: Note) => {
    if (note.entityTable === "users") return isAdmin ? users.find(item => item.id === note.entityId)?.name ?? "Usuário" : note.entityId === user?.id ? user.name : "Usuário";
    if (note.entityTable === "services") return services.find(item => item.id === note.entityId)?.title ?? "Serviço";
    return tasks.find(item => item.id === note.entityId)?.title ?? "Tarefa";
  };

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: NoteFilters = { page: 1, limit: filters.limit ?? 20 };
    if (searchText.trim()) next.title = searchText.trim();
    if (entityDraft) next.entityTable = entityDraft;
    if (isAdmin && authorDraft) next.userId = authorDraft;
    setFilters(next); setMessage(null); setError(null);
  }
  function clearFilters() { setSearchText(""); setEntityDraft(""); setAuthorDraft(""); setFilters({ page: 1, limit: 20 }); }
  async function confirmDelete() {
    if (!deleting || deleting.userId !== user?.id) return;
    try { await deleteMutation.mutateAsync(deleting.id); setDeleting(null); setMessage("Anotação excluída."); setError(null); }
    catch (cause) { setError(cause instanceof ApiError ? cause.message : "Não foi possível excluir a anotação."); }
  }
  function toggleExpanded(id: string) { setExpandedIds(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]); }
  const first = pagination?.total ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const last = pagination ? Math.min(pagination.page * pagination.limit, pagination.total) : 0;
  const hasFilters = Object.keys(filters).some(key => !["page", "limit"].includes(key));

  return <WorkspaceLayout title="Notes">
    <section className="flex flex-col gap-4 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between"><div className="max-w-2xl space-y-2"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Conhecimento</p><h1 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">Notes</h1><p className="text-sm leading-6 text-muted-foreground">Registre contexto e observações vinculadas a usuários, serviços ou tarefas.</p></div><Button onClick={() => { setEditing(null); setFormOpen(true); }} disabled={busyRefs || refsError}><Plus className="size-4" />New note</Button></section>
    {(message || error) && <div role={error ? "alert" : "status"} className={`flex items-start gap-2 rounded-lg border px-4 py-3 text-sm ${error ? "border-destructive/25 bg-destructive/5 text-destructive" : "border-success/25 bg-success/5 text-success"}`}><AlertCircle className="mt-0.5 size-4 shrink-0" /><p className="flex-1">{error ?? message}</p><button type="button" onClick={() => { setError(null); setMessage(null); }} aria-label="Dispensar mensagem"><X className="size-4" /></button></div>}
    {refsError && <div role="alert" className="flex flex-col gap-3 rounded-lg border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm text-destructive sm:flex-row sm:items-center sm:justify-between"><span>Não foi possível carregar todas as opções de referência. Tente novamente antes de criar uma anotação.</span><Button type="button" variant="outline" size="sm" onClick={() => { if (servicesQuery.isError) void servicesQuery.refetch(); if (tasksQuery.isError) void tasksQuery.refetch(); if (isAdmin && usersQuery.isError) void usersQuery.refetch(); }}>Tentar novamente</Button></div>}
    <section className="overflow-hidden rounded-xl border border-border bg-card">
      <form onSubmit={applyFilters} className="grid gap-3 border-b border-border bg-muted/10 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1fr)_190px_230px_auto] lg:items-end">
        <div className="space-y-2"><label htmlFor="notes-search" className="text-xs font-medium text-muted-foreground">Título da anotação</label><div className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><input id="notes-search" value={searchText} onChange={e => setSearchText(e.target.value)} placeholder="Buscar pelo título" className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/30" /></div></div>
        <div className="space-y-2"><label htmlFor="notes-entity" className="text-xs font-medium text-muted-foreground">Tipo de referência</label><select id="notes-entity" value={entityDraft} onChange={e => setEntityDraft(e.target.value as NoteEntity | "")} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"><option value="">Todos os tipos</option><option value="users">Usuários</option><option value="services">Serviços</option><option value="tasks">Tarefas</option></select></div>
        {isAdmin && <div className="space-y-2"><label htmlFor="notes-author" className="text-xs font-medium text-muted-foreground">Autor</label><select id="notes-author" value={authorDraft} onChange={e => setAuthorDraft(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"><option value="">Todos os autores</option>{users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>}
        <div className="flex gap-2"><Button type="submit" className="flex-1 lg:flex-none"><Search className="size-4" />Buscar</Button><Button type="button" variant="outline" onClick={clearFilters}>Limpar</Button></div>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/10 px-4 py-3 text-xs text-muted-foreground sm:px-5"><span>{pagination?.total ?? 0} anotações encontradas</span>{notesQuery.isFetching && <span>Atualizando…</span>}</div>
      {notesQuery.isPending ? <div className="divide-y divide-border" role="status" aria-label="Carregando anotações">{Array.from({ length: 5 }, (_, i) => <div key={i} className="space-y-2 px-5 py-5"><div className="h-4 w-1/3 animate-pulse rounded bg-muted" /><div className="h-3 w-3/4 animate-pulse rounded bg-muted" /></div>)}</div>
      : notesQuery.isError ? <div className="p-8 text-center"><p className="text-sm font-medium text-destructive">Não foi possível carregar as anotações.</p><p className="mt-1 text-sm text-muted-foreground">{notesQuery.error instanceof ApiError ? notesQuery.error.message : "Verifique a conexão e tente novamente."}</p><Button variant="outline" size="sm" className="mt-4" onClick={() => void notesQuery.refetch()}><RefreshCw className="size-4" />Tentar novamente</Button></div>
      : !notes.length ? <div className="px-6 py-14 text-center"><p className="text-sm font-medium">{hasFilters ? "Nenhuma anotação corresponde aos filtros." : "Ainda não há anotações."}</p><p className="mt-1 text-sm text-muted-foreground">{hasFilters ? "Experimente ajustar ou limpar os filtros." : "Crie uma anotação para registrar informações importantes."}</p>{hasFilters && <Button variant="outline" size="sm" className="mt-4" onClick={clearFilters}>Limpar filtros</Button>}</div>
      : <><div className="divide-y divide-border">{notes.map(note => { const expanded = expandedIds.includes(note.id); const isAuthor = note.userId === user?.id; return <article key={note.id} className="px-4 py-4 transition-colors hover:bg-muted/10 sm:px-5 sm:py-5"><div className="flex items-start gap-3"><div className="min-w-0 flex-1"><button type="button" onClick={() => toggleExpanded(note.id)} aria-expanded={expanded} className="flex w-full items-start justify-between gap-3 text-left"><span className="font-medium text-foreground">{note.title}</span><ChevronDown className={`mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform ${expanded ? "rotate-180" : ""}`} /></button><p className={`mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground ${expanded ? "" : "line-clamp-2"}`}>{note.content}</p><Link to={"/notes/" + note.id} className="mt-2 inline-flex text-xs font-medium text-primary underline-offset-4 hover:underline">Abrir detalhe</Link><div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground"><span>{entityLabels[note.entityTable]}: {note.entityTable === "services" ? services.some(service => service.id === note.entityId) ? <Link to={`/services/${note.entityId}`} className="text-foreground/80 underline-offset-4 hover:text-primary hover:underline">{referenceLabel(note)}</Link> : <span className="text-foreground/80">{referenceLabel(note)}</span> : note.entityTable === "tasks" ? tasks.some(task => task.id === note.entityId) ? <Link to={`/tasks/${note.entityId}`} className="text-foreground/80 underline-offset-4 hover:text-primary hover:underline">{referenceLabel(note)}</Link> : <span className="text-foreground/80">{referenceLabel(note)}</span> : <span className="text-foreground/80">{referenceLabel(note)}</span>}</span><span>Por {note.user.name}</span><span>Atualizada em {formatDate(note.updatedAt)}</span></div></div>{isAuthor && <div className="flex shrink-0 gap-1"><Button type="button" variant="ghost" size="sm" onClick={() => { setEditing(note); setFormOpen(true); }} aria-label={`Editar anotação ${note.title}`}>Editar</Button><Button type="button" variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => setDeleting(note)} aria-label={`Excluir anotação ${note.title}`}>Excluir</Button></div>}</div></article>; })}</div><div className="flex flex-col gap-3 border-t border-border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"><p className="text-xs text-muted-foreground">Exibindo <span className="font-medium text-foreground tabular-nums">{first}–{last}</span> de <span className="font-medium text-foreground tabular-nums">{pagination?.total ?? 0}</span></p><div className="flex items-center justify-between gap-3 sm:justify-end"><span className="text-xs text-muted-foreground">Página {pagination?.page ?? 1} de {pagination?.totalPages ?? 1}</span><div className="flex gap-1"><Button variant="outline" size="icon" className="size-8" disabled={!pagination || pagination.page <= 1 || notesQuery.isFetching} onClick={() => setFilters(c => ({ ...c, page: Math.max(1,(c.page ?? 1)-1) }))} aria-label="Página anterior"><ChevronLeft className="size-4" /></Button><Button variant="outline" size="icon" className="size-8" disabled={!pagination || pagination.page >= pagination.totalPages || notesQuery.isFetching} onClick={() => setFilters(c => ({ ...c, page: (c.page ?? 1)+1 }))} aria-label="Próxima página"><ChevronRight className="size-4" /></Button></div></div></div></>}
    </section>
    <footer className="flex items-center gap-2 border-t border-border pt-5 text-xs text-muted-foreground"><ShieldCheck className="size-3.5 text-success" />Somente o autor pode editar ou excluir uma anotação, inclusive quando o leitor é ADMIN.</footer>
    <NoteFormDialog key={`${formOpen ? "open" : "closed"}-${editing?.id ?? "new"}`} open={formOpen} onOpenChange={setFormOpen} note={editing} referenceName={editing ? referenceLabel(editing) : undefined} services={services} tasks={tasks} users={users} onSaved={setMessage} />
    <ConfirmDialog open={Boolean(deleting)} onOpenChange={open => { if (!open) setDeleting(null); }} title="Excluir anotação" description={<>Excluir <strong>{deleting?.title}</strong>? Esta ação não pode ser desfeita.</>} confirmLabel="Excluir anotação" isPending={deleteMutation.isPending} onConfirm={() => void confirmDelete()} />
  </WorkspaceLayout>;
}
