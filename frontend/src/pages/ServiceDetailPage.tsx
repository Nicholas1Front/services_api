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
        <ServiceFormDialog key={`edit-${service.id}-${formOpen}`} open={formOpen} onOpenChange={setFormOpen} service={service} onSaved={setMessage} />
        <ServiceVisibilityDialog key={`visibility-${service.id}`} service={service} open={visibilityOpen} onOpenChange={setVisibilityOpen} onSaved={() => setMessage("Visibilidade atualizada.")} />
        <ConfirmDialog open={deleteOpen} onOpenChange={setDeleteOpen} title="Excluir serviço" description={<>Excluir <strong>{service.title}</strong>? As tarefas vinculadas também serão removidas. Esta ação não pode ser desfeita.</>} confirmLabel="Excluir serviço" isPending={removeMutation.isPending} onConfirm={() => void confirmDelete()} />
      </>}
    </div>
  </WorkspaceLayout>;
}
