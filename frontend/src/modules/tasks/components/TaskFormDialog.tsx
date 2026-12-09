import { useState } from "react";
import type { FormEvent } from "react";
import { AlertCircle, Check, LoaderCircle } from "lucide-react";
import { ApiError } from "@/api/api.error";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { useCreateTask, useUpdateTask, useUpdateTaskDeliveryDate } from "@/modules/tasks/hooks/use-tasks";
import type { Task, TaskStatus, UpdateTaskInput } from "@/modules/tasks/types/task.types";
import type { UserRole } from "@/modules/auth/types/auth.types";
import type { Service } from "@/modules/services/types/service.types";
import type { User } from "@/modules/users/types/user.types";

const statuses: { value: TaskStatus; label: string }[] = [
  { value: "PENDING", label: "Pendente" }, { value: "IN_PROGRESS", label: "Em andamento" },
  { value: "BLOCKED", label: "Bloqueada" }, { value: "COMPLETED", label: "Concluída" }, { value: "CANCELLED", label: "Cancelada" },
];
const roleLabels: Record<UserRole, string> = {
  ADMIN: "Administrador", DEVELOPER: "Desenvolvedor", DESIGNER: "Designer",
  MARKETING: "Marketing", QA: "Qualidade", FINANCE: "Financeiro", SALES: "Comercial",
};

interface Props { open: boolean; onOpenChange: (open: boolean) => void; task?: Task | null; services: Service[]; users: User[]; onSaved: (message: string) => void; }

export function TaskFormDialog({ open, onOpenChange, task = null, services, users, onSaved }: Props) {
  const { user } = useAuth();
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask();
  const deliveryMutation = useUpdateTaskDeliveryDate();
  const isEditing = Boolean(task);
  const isCreator = task?.creatorId === user?.id;
  const isAdmin = user?.role === "ADMIN";
  const isPending = createMutation.isPending || updateMutation.isPending || deliveryMutation.isPending;
  const [serviceId, setServiceId] = useState(task?.serviceId ?? "");
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? "PENDING");
  const [observations, setObservations] = useState(task?.observations ?? "");
  const [deliveryDate, setDeliveryDate] = useState(task?.deliveryDate?.slice(0, 10) ?? "");
  const [assignedToId, setAssignedToId] = useState(task?.assignedToId ?? "");
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [error, setError] = useState<string | null>(null);
  const selectedService = services.find(service => service.id === serviceId);
  const canAssign = isEditing && isCreator && isAdmin;
  const availableRoles = selectedService?.visibility.map(item => item.role) ?? [];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanDescription = description.trim();
    const cleanObservations = observations.trim();
    if (!cleanTitle || cleanTitle.length > 150 || !cleanDescription || cleanDescription.length > 2000 || cleanObservations.length > 2000) {
      setError("Confira os limites: título de 1 a 150, descrição de 1 a 2.000 e observações de até 2.000 caracteres.");
      return;
    }
    setError(null);
    try {
      if (task) {
        const input: UpdateTaskInput = {};
        if (cleanTitle !== task.title) input.title = cleanTitle;
        if (cleanDescription !== task.description) input.description = cleanDescription;
        if (status !== task.status) input.status = status;
        if (cleanObservations !== (task.observations ?? "")) input.observations = cleanObservations || null;
        if (canAssign && assignedToId !== (task.assignedToId ?? "")) input.assignedToId = assignedToId || null;
        if (Object.keys(input).length) await updateMutation.mutateAsync({ taskId: task.id, input });
        const nextDate = deliveryDate ? new Date(`${deliveryDate}T12:00:00`).toISOString() : null;
        const oldDate = task.deliveryDate ? task.deliveryDate.slice(0, 10) : "";
        const hasDeliveryDateChanged = isCreator && deliveryDate !== oldDate;
        if (hasDeliveryDateChanged) await deliveryMutation.mutateAsync({ taskId: task.id, input: { deliveryDate: nextDate } });
        if (!Object.keys(input).length && !hasDeliveryDateChanged) { setError("Nenhuma alteração foi identificada."); return; }
        onSaved("Tarefa atualizada.");
      } else {
        if (!selectedService || !availableRoles.length || !roles.length) {
          setError("Selecione um serviço com papéis de visibilidade disponíveis e escolha pelo menos um papel.");
          return;
        }
        await createMutation.mutateAsync({
          serviceId, title: cleanTitle, description: cleanDescription, status,
          deliveryDate: deliveryDate ? new Date(`${deliveryDate}T12:00:00`).toISOString() : null,
          observations: cleanObservations || null, assignedToId: assignedToId || null, roles,
        });
        onSaved("Tarefa criada.");
      }
      onOpenChange(false);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Não foi possível salvar a tarefa.");
    }
  }

  return <Dialog open={open} onOpenChange={next => { if (!isPending) onOpenChange(next); }}>
    <DialogContent className="max-h-[min(92svh,820px)] overflow-y-auto">
      <DialogHeader><DialogTitle>{isEditing ? "Editar tarefa" : "Nova tarefa"}</DialogTitle><DialogDescription>{isEditing ? "Os campos gerais podem ser editados pelo criador ou responsável. Responsável e entrega são exclusivos do criador." : "Escolha um serviço de sua propriedade e os papéis autorizados a visualizar a tarefa."}</DialogDescription></DialogHeader>
      <form id="task-form" onSubmit={submit} className="space-y-4">
        {!isEditing && <div className="space-y-2"><label htmlFor="task-service" className="text-sm font-medium">Serviço</label><select id="task-service" required value={serviceId} disabled={isPending} onChange={e => { setServiceId(e.target.value); setRoles([]); }} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"><option value="">Selecione um serviço</option>{services.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}</select>{selectedService && !availableRoles.length && <p className="text-xs text-warning">Este serviço ainda não possui papéis liberados. Configure a visibilidade antes de criar tarefas.</p>}{!services.length && <p className="text-xs text-muted-foreground">Você ainda não é proprietário de um serviço disponível para criação.</p>}</div>}
        <div className="space-y-2"><label htmlFor="task-title" className="text-sm font-medium">Título</label><input id="task-title" required maxLength={150} value={title} disabled={isPending} onChange={e => setTitle(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/30" /></div>
        <div className="space-y-2"><label htmlFor="task-description" className="text-sm font-medium">Descrição</label><textarea id="task-description" required maxLength={2000} rows={4} value={description} disabled={isPending} onChange={e => setDescription(e.target.value)} className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm leading-6 outline-none focus-visible:ring-2 focus-visible:ring-ring/30" /><p className="text-right text-xs text-muted-foreground tabular-nums">{description.length}/2.000</p></div>
        <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><label htmlFor="task-status" className="text-sm font-medium">Status</label><select id="task-status" value={status} disabled={isPending} onChange={e => setStatus(e.target.value as TaskStatus)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm">{statuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select></div>{(isCreator || !isEditing) && <div className="space-y-2"><label htmlFor="task-delivery" className="text-sm font-medium">Data de entrega <span className="text-muted-foreground">(opcional)</span></label><input id="task-delivery" type="date" value={deliveryDate} disabled={isPending || (isEditing && !isCreator)} onChange={e => setDeliveryDate(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" /></div>}</div>
        {(canAssign || (!isEditing && isAdmin)) && <div className="space-y-2"><label htmlFor="task-assignee" className="text-sm font-medium">Responsável <span className="text-muted-foreground">(opcional)</span></label><select id="task-assignee" value={assignedToId} disabled={isPending} onChange={e => setAssignedToId(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"><option value="">Sem responsável</option>{users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>}
        <div className="space-y-2"><label htmlFor="task-observations" className="text-sm font-medium">Observações <span className="text-muted-foreground">(opcional)</span></label><textarea id="task-observations" maxLength={2000} rows={3} value={observations} disabled={isPending} onChange={e => setObservations(e.target.value)} className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm leading-6 outline-none focus-visible:ring-2 focus-visible:ring-ring/30" /></div>
        {!isEditing && <fieldset className="space-y-2"><legend className="text-sm font-medium">Papéis com acesso</legend>{availableRoles.length ? availableRoles.map(role => <label key={role} className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm"><input type="checkbox" checked={roles.includes(role)} disabled={isPending} onChange={e => setRoles(current => e.target.checked ? [...current, role] : current.filter(r => r !== role))} className="size-4 accent-primary" />{roleLabels[role]}</label>) : <p className="text-xs text-muted-foreground">Nenhum papel disponível no serviço selecionado.</p>}</fieldset>}
        {error && <div role="alert" className="flex gap-2 rounded-lg border border-destructive/25 bg-destructive/5 p-3 text-sm text-destructive"><AlertCircle className="size-4 shrink-0" />{error}</div>}
      </form>
      <DialogFooter><Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>Cancelar</Button><Button type="submit" form="task-form" disabled={isPending || (!isEditing && (!services.length || !selectedService || !availableRoles.length))}>{isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Check className="size-4" />}{isPending ? "Salvando..." : isEditing ? "Salvar alterações" : "Criar tarefa"}</Button></DialogFooter>
    </DialogContent>
  </Dialog>;
}
