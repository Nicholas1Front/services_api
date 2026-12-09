import { useState } from "react";
import type { FormEvent } from "react";
import { AlertCircle, Check, LoaderCircle } from "lucide-react";
import { ApiError } from "@/api/api.error";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { useCreateNote, useUpdateNote } from "@/modules/notes/hooks/use-notes";
import type { Note, NoteEntity } from "@/modules/notes/types/note.types";
import type { Service } from "@/modules/services/types/service.types";
import type { Task } from "@/modules/tasks/types/task.types";
import type { User } from "@/modules/users/types/user.types";

interface Props { open: boolean; onOpenChange: (open: boolean) => void; note?: Note | null; referenceName?: string; services: Service[]; tasks: Task[]; users: User[]; onSaved: (message: string) => void; }

export function NoteFormDialog({ open, onOpenChange, note = null, referenceName, services, tasks, users, onSaved }: Props) {
  const { user } = useAuth();
  const createMutation = useCreateNote();
  const updateMutation = useUpdateNote();
  const isEditing = Boolean(note);
  const isPending = createMutation.isPending || updateMutation.isPending;
  const [title, setTitle] = useState(note?.title ?? "");
  const [content, setContent] = useState(note?.content ?? "");
  const [entityTable, setEntityTable] = useState<NoteEntity>(note?.entityTable ?? "services");
  const [entityId, setEntityId] = useState(note?.entityId ?? "");
  const [error, setError] = useState<string | null>(null);
  const entityOptions = entityTable === "users"
    ? (user?.role === "ADMIN" ? users.map(item => ({ id: item.id, label: item.name })) : user ? [{ id: user.id, label: user.name }] : [])
    : entityTable === "services" ? services.map(item => ({ id: item.id, label: item.title }))
    : tasks.map(item => ({ id: item.id, label: item.title }));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanContent = content.trim();
    if (!cleanTitle || cleanTitle.length > 150 || !cleanContent || cleanContent.length > 10000) {
      setError("O título deve ter de 1 a 150 caracteres e o conteúdo de 1 a 10.000 caracteres.");
      return;
    }
    setError(null);
    try {
      if (note) {
        const input: { title?: string; content?: string } = {};
        if (cleanTitle !== note.title) input.title = cleanTitle;
        if (cleanContent !== note.content) input.content = cleanContent;
        if (!Object.keys(input).length) { setError("Nenhuma alteração foi identificada."); return; }
        await updateMutation.mutateAsync({ noteId: note.id, input });
        onSaved("Anotação atualizada.");
      } else {
        if (!entityId) { setError("Selecione a referência desta anotação."); return; }
        await createMutation.mutateAsync({ title: cleanTitle, content: cleanContent, entityTable, entityId });
        onSaved("Anotação criada.");
      }
      onOpenChange(false);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Não foi possível salvar a anotação.");
    }
  }

  return <Dialog open={open} onOpenChange={next => { if (!isPending) onOpenChange(next); }}>
    <DialogContent className="max-h-[min(92svh,820px)] overflow-y-auto">
      <DialogHeader><DialogTitle>{isEditing ? "Editar anotação" : "Nova anotação"}</DialogTitle><DialogDescription>{isEditing ? "Edite o título e o conteúdo. A referência original permanece fixa." : "Registre uma informação vinculada a um usuário, serviço ou tarefa."}</DialogDescription></DialogHeader>
      <form id="note-form" onSubmit={submit} className="space-y-4">
        <div className="space-y-2"><label htmlFor="note-title" className="text-sm font-medium">Título</label><input id="note-title" required maxLength={150} value={title} disabled={isPending} onChange={e => setTitle(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/30" /></div>
        <div className="space-y-2"><label htmlFor="note-content" className="text-sm font-medium">Conteúdo</label><textarea id="note-content" required maxLength={10000} rows={9} value={content} disabled={isPending} onChange={e => setContent(e.target.value)} className="w-full resize-y rounded-lg border border-input bg-background px-3 py-2.5 text-sm leading-6 outline-none focus-visible:ring-2 focus-visible:ring-ring/30" /><p className="text-right text-xs text-muted-foreground tabular-nums">{content.length.toLocaleString("pt-BR")}/10.000</p></div>
        {note ? <div className="space-y-2"><span className="text-sm font-medium">Referência</span><div className="rounded-lg border border-border bg-muted/30 px-3 py-2.5 text-sm text-muted-foreground">{note.entityTable === "users" ? "Usuário" : note.entityTable === "services" ? "Serviço" : "Tarefa"} · {referenceName ?? "Referência vinculada"}</div></div> : <div className="grid gap-3 sm:grid-cols-2"><div className="space-y-2"><label htmlFor="note-entity-type" className="text-sm font-medium">Tipo de referência</label><select id="note-entity-type" value={entityTable} disabled={isPending} onChange={e => { setEntityTable(e.target.value as NoteEntity); setEntityId(""); }} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"><option value="services">Serviço</option><option value="tasks">Tarefa</option><option value="users">Usuário</option></select></div><div className="space-y-2"><label htmlFor="note-entity" className="text-sm font-medium">Referência</label><select id="note-entity" required value={entityId} disabled={isPending || !entityOptions.length} onChange={e => setEntityId(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"><option value="">Selecione uma referência</option>{entityOptions.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}</select></div>{!entityOptions.length && <p className="text-xs text-muted-foreground sm:col-span-2">Não há entidades disponíveis para esse tipo de referência na sua conta.</p>}</div>}
        {error && <div role="alert" className="flex gap-2 rounded-lg border border-destructive/25 bg-destructive/5 p-3 text-sm text-destructive"><AlertCircle className="size-4 shrink-0" />{error}</div>}
      </form>
      <DialogFooter><Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>Cancelar</Button><Button type="submit" form="note-form" disabled={isPending || (!isEditing && !entityOptions.length)}>{isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Check className="size-4" />}{isPending ? "Salvando..." : isEditing ? "Salvar alterações" : "Criar anotação"}</Button></DialogFooter>
    </DialogContent>
  </Dialog>;
}
