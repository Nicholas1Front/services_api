import { useState } from "react";
import type { FormEvent } from "react";
import { AlertCircle, Check, LoaderCircle } from "lucide-react";
import { ApiError } from "@/api/api.error";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useCreateService, useUpdateService } from "@/modules/services/hooks/use-services";
import type { CreateServiceInput, Service, ServiceStatus, UpdateServiceInput } from "@/modules/services/types/service.types";

const statuses: { value: ServiceStatus; label: string }[] = [
  { value: "PENDING", label: "Pendente" },
  { value: "IN_PROGRESS", label: "Em andamento" },
  { value: "COMPLETED", label: "Concluído" },
  { value: "CANCELLED", label: "Cancelado" },
];

interface Props { open: boolean; onOpenChange: (open: boolean) => void; service?: Service | null; onSaved: (message: string) => void; }

export function ServiceFormDialog({ open, onOpenChange, service = null, onSaved }: Props) {
  const createMutation = useCreateService();
  const updateMutation = useUpdateService();
  const isEditing = Boolean(service);
  const isPending = createMutation.isPending || updateMutation.isPending;
  const [title, setTitle] = useState(service?.title ?? "");
  const [description, setDescription] = useState(service?.description ?? "");
  const [status, setStatus] = useState<ServiceStatus>(service?.status ?? "PENDING");
  const [error, setError] = useState<string | null>(null);

  function close(next: boolean) { if (isPending && !next) return; onOpenChange(next); }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanDescription = description.trim();
    if (!cleanTitle || cleanTitle.length > 150 || cleanDescription.length > 2000) {
      setError("Confira os limites: título de 1 a 150 caracteres e descrição de até 2.000.");
      return;
    }
    setError(null);
    try {
      if (service) {
        const input: UpdateServiceInput = {};
        if (cleanTitle !== service.title) input.title = cleanTitle;
        if (cleanDescription !== (service.description ?? "")) input.description = cleanDescription || null;
        if (status !== service.status) input.status = status;
        if (!Object.keys(input).length) { setError("Nenhuma alteração foi identificada."); return; }
        await updateMutation.mutateAsync({ serviceId: service.id, input });
        onSaved("Serviço atualizado.");
      } else {
        const input: CreateServiceInput = { title: cleanTitle, status };
        if (cleanDescription) input.description = cleanDescription;
        await createMutation.mutateAsync(input);
        onSaved("Serviço criado.");
      }
      close(false);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Não foi possível salvar o serviço.");
    }
  }

  return <Dialog open={open} onOpenChange={close}>
    <DialogContent className="max-h-[min(90svh,760px)] overflow-y-auto">
      <DialogHeader><DialogTitle>{isEditing ? "Editar serviço" : "Novo serviço"}</DialogTitle><DialogDescription>{isEditing ? "Atualize os dados operacionais. A visibilidade é gerenciada separadamente pelo proprietário." : "Cadastre um serviço no workspace. A visibilidade poderá ser configurada pelo proprietário depois da criação."}</DialogDescription></DialogHeader>
      <form id="service-form" onSubmit={submit} className="space-y-4">
        <div className="space-y-2"><label htmlFor="service-title" className="text-sm font-medium">Título</label><input id="service-title" required maxLength={150} value={title} disabled={isPending} onChange={e => setTitle(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/30" /></div>
        <div className="space-y-2"><label htmlFor="service-description" className="text-sm font-medium">Descrição <span className="text-muted-foreground">(opcional)</span></label><textarea id="service-description" maxLength={2000} rows={5} value={description} disabled={isPending} onChange={e => setDescription(e.target.value)} className="w-full resize-y rounded-lg border border-input bg-background px-3 py-2.5 text-sm leading-6 outline-none focus-visible:ring-2 focus-visible:ring-ring/30" /><p className="text-right text-xs text-muted-foreground tabular-nums">{description.length}/2.000</p></div>
        <div className="space-y-2"><label htmlFor="service-status" className="text-sm font-medium">Status</label><select id="service-status" value={status} disabled={isPending} onChange={e => setStatus(e.target.value as ServiceStatus)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/30">{statuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
        {error && <div role="alert" className="flex gap-2 rounded-lg border border-destructive/25 bg-destructive/5 p-3 text-sm text-destructive"><AlertCircle className="size-4 shrink-0" />{error}</div>}
      </form>
      <DialogFooter><Button type="button" variant="outline" onClick={() => close(false)} disabled={isPending}>Cancelar</Button><Button type="submit" form="service-form" disabled={isPending}>{isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Check className="size-4" />}{isPending ? "Salvando..." : isEditing ? "Salvar alterações" : "Criar serviço"}</Button></DialogFooter>
    </DialogContent>
  </Dialog>;
}
