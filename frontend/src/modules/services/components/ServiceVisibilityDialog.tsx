import { useState } from "react";
import { AlertCircle, Check, LoaderCircle, ShieldCheck } from "lucide-react";
import { ApiError } from "@/api/api.error";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useUpdateServiceVisibility } from "@/modules/services/hooks/use-services";
import type { Service } from "@/modules/services/types/service.types";
import type { UserRole } from "@/modules/auth/types/auth.types";

const roles: { value: UserRole; label: string }[] = [
  { value: "ADMIN", label: "Administrador" }, { value: "DEVELOPER", label: "Desenvolvedor" },
  { value: "DESIGNER", label: "Designer" }, { value: "MARKETING", label: "Marketing" },
  { value: "QA", label: "Qualidade (QA)" }, { value: "FINANCE", label: "Financeiro" },
  { value: "SALES", label: "Comercial" },
];

interface Props { service: Service | null; open: boolean; onOpenChange: (open: boolean) => void; onSaved: (message: string) => void; }

export function ServiceVisibilityDialog({ service, open, onOpenChange, onSaved }: Props) {
  const mutation = useUpdateServiceVisibility();
  const [selected, setSelected] = useState<UserRole[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [previousId, setPreviousId] = useState<string | null>(null);
  if (service && service.id !== previousId) {
    setPreviousId(service.id);
    setSelected(service.visibility.map(item => item.role));
    setError(null);
  }
  async function submit() {
    if (!service) return;
    setError(null);
    try {
      await mutation.mutateAsync({ serviceId: service.id, input: { roles: selected } });
      onSaved("Visibilidade atualizada.");
      onOpenChange(false);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Não foi possível atualizar a visibilidade.");
    }
  }
  return <Dialog open={open} onOpenChange={next => { if (!mutation.isPending) onOpenChange(next); }}>
    <DialogContent>
      <DialogHeader><DialogTitle>Visibilidade do serviço</DialogTitle><DialogDescription>Escolha quais papéis podem visualizar este serviço. Essa configuração só pode ser alterada pelo proprietário.</DialogDescription></DialogHeader>
      <div className="space-y-3">
        {roles.map(role => <label key={role.value} className="flex cursor-pointer items-center gap-3 rounded-lg border border-border px-3 py-2.5 text-sm hover:bg-muted/40"><input type="checkbox" checked={selected.includes(role.value)} disabled={mutation.isPending} onChange={e => setSelected(current => e.target.checked ? [...current, role.value] : current.filter(item => item !== role.value))} className="size-4 accent-primary" /><span className="flex-1">{role.label}</span></label>)}
        <p className="flex gap-2 text-xs leading-5 text-muted-foreground"><ShieldCheck className="mt-0.5 size-4 shrink-0" />Usuários só terão acesso por papel quando esse papel estiver liberado aqui.</p>
      </div>
      {error && <div role="alert" className="flex gap-2 rounded-lg border border-destructive/25 bg-destructive/5 p-3 text-sm text-destructive"><AlertCircle className="size-4 shrink-0" />{error}</div>}
      <DialogFooter><Button variant="outline" onClick={() => onOpenChange(false)} disabled={mutation.isPending}>Cancelar</Button><Button onClick={() => void submit()} disabled={mutation.isPending}>{mutation.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Check className="size-4" />}Salvar visibilidade</Button></DialogFooter>
    </DialogContent>
  </Dialog>;
}
