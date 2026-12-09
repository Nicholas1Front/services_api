import { Link, useParams } from "react-router-dom";
import { AlertCircle, ArrowLeft, FileText, RefreshCw } from "lucide-react";
import { ApiError } from "@/api/api.error";
import { Button } from "@/components/ui/button";
import { WorkspaceLayout } from "@/components/layout/WorkspaceLayout";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { useNote } from "@/modules/notes/hooks/use-notes";
import { useService } from "@/modules/services/hooks/use-services";
import { useTask } from "@/modules/tasks/hooks/use-tasks";

const entityLabels = { users: "Usuário", services: "Serviço", tasks: "Tarefa" } as const;
const formatDate = (value: string) => new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value));

export function NoteDetailPage() {
  const { noteId = "" } = useParams();
  const { user } = useAuth();
  const noteQuery = useNote(noteId);
  const note = noteQuery.data;
  const serviceQuery = useService(note?.entityTable === "services" ? note.entityId : "");
  const taskQuery = useTask(note?.entityTable === "tasks" ? note.entityId : "");
  const canViewTaskService = Boolean(taskQuery.data && (user?.role === "ADMIN" || taskQuery.data.service.ownerId === user?.id || taskQuery.data.service.visibility.some(item => item.role === user?.role)));
  const taskServiceQuery = useService(canViewTaskService ? taskQuery.data?.service.id ?? "" : "");

  return (
    <WorkspaceLayout title={note?.title ?? "Note details"} eyebrow="Notes">
      <div className="space-y-5">
        <Link to="/notes" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft className="size-4" />Voltar para Notes</Link>
        {noteQuery.isPending ? <div className="space-y-4" role="status" aria-label="Carregando anotação"><div className="h-7 w-1/3 animate-pulse rounded bg-muted" /><div className="h-48 animate-pulse rounded-xl border border-border bg-card" /></div>
        : noteQuery.isError || !note ? <section className="rounded-xl border border-border bg-card p-8 text-center"><AlertCircle className="mx-auto size-5 text-destructive" /><h1 className="mt-3 text-base font-semibold">Anotação indisponível</h1><p className="mt-1 text-sm text-muted-foreground">{noteQuery.error instanceof ApiError ? noteQuery.error.message : "A anotação não está disponível para sua conta ou não existe."}</p><Button variant="outline" size="sm" className="mt-4" onClick={() => void noteQuery.refetch()}><RefreshCw className="size-4" />Tentar novamente</Button></section>
        : <>
          <header className="space-y-3 border-b border-border pb-6">
            <div className="flex items-center gap-2 text-xs text-muted-foreground"><span>Notes</span><span>/</span><span>Detalhes</span></div>
            <div className="flex items-start gap-3"><FileText className="mt-1 size-5 shrink-0 text-muted-foreground" /><div className="min-w-0"><h1 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">{note.title}</h1><p className="mt-2 text-xs text-muted-foreground">Por {note.user.name} · Criada em {formatDate(note.createdAt)} · Atualizada em {formatDate(note.updatedAt)}</p></div></div>
          </header>
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
            <article className="min-w-0 rounded-xl border border-border bg-card p-5 sm:p-6"><h2 className="text-sm font-semibold">Conteúdo</h2><p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-muted-foreground">{note.content}</p></article>
            <aside className="h-fit space-y-4 rounded-xl border border-border bg-card p-5">
              <h2 className="text-sm font-semibold">Referência</h2>
              <p className="text-xs text-muted-foreground">A referência fornece contexto, mas não concede acesso à entidade nem permissão para alterá-la.</p>
              <div className="rounded-lg border border-border bg-muted/20 px-3 py-3">
                <p className="text-xs text-muted-foreground">{entityLabels[note.entityTable]}</p>
                {note.entityTable === "services" ? serviceQuery.isPending ? <p className="mt-1 text-sm text-muted-foreground">Carregando referência…</p> : serviceQuery.isSuccess ? <Link to={"/services/" + note.entityId} className="mt-1 block text-sm font-medium text-primary underline-offset-4 hover:underline">{serviceQuery.data.title}</Link> : <p className="mt-1 text-sm text-muted-foreground">Referência indisponível para seu perfil.</p>
                : note.entityTable === "tasks" ? taskQuery.isPending ? <p className="mt-1 text-sm text-muted-foreground">Carregando referência…</p> : taskQuery.isSuccess ? <><Link to={"/tasks/" + note.entityId} className="mt-1 block text-sm font-medium text-primary underline-offset-4 hover:underline">{taskQuery.data.title}</Link><p className="mt-2 text-xs text-muted-foreground">Serviço relacionado</p>{!canViewTaskService ? <p className="mt-1 text-sm text-muted-foreground">Serviço indisponível para seu perfil.</p> : taskServiceQuery.isPending ? <p className="mt-1 text-sm text-muted-foreground">Carregando serviço…</p> : taskServiceQuery.isSuccess ? <Link to={"/services/" + taskQuery.data.service.id} className="mt-1 block text-sm text-primary underline-offset-4 hover:underline">{taskServiceQuery.data.title}</Link> : <p className="mt-1 text-sm text-muted-foreground">Serviço indisponível para seu perfil.</p>}</> : <p className="mt-1 text-sm text-muted-foreground">Referência indisponível para seu perfil.</p>
                : <p className="mt-1 text-sm font-medium">{note.entityId === user?.id ? user.name : "Usuário referenciado"}</p>}
              </div>
              {note.userId === user?.id ? <p className="border-t border-border pt-3 text-xs leading-5 text-muted-foreground">Você é o autor desta anotação. A edição e a exclusão continuam disponíveis na listagem de Notes.</p> : <p className="border-t border-border pt-3 text-xs leading-5 text-muted-foreground">Somente o autor pode editar ou excluir esta anotação, inclusive quando o leitor é ADMIN.</p>}
            </aside>
          </div>
        </>}
      </div>
    </WorkspaceLayout>
  );
}
