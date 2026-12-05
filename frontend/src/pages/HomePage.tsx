import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  CheckCircle2,
  ClipboardList,
  FileText,
  Layers3,
  LogOut,
  RefreshCw,
} from "lucide-react";
import { ApiError } from "@/api/api.error";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { useDashboard } from "@/modules/dashboard/hooks/use-dashboard";
import type {
  DashboardNote,
  DashboardService,
  DashboardTask,
  ServiceStatus,
  TaskStatus,
} from "@/modules/dashboard/types/dashboard.types";

const serviceStatusLabels: Record<ServiceStatus, string> = {
  PENDING: "Pendente",
  IN_PROGRESS: "Em andamento",
  COMPLETED: "Concluído",
  CANCELLED: "Cancelado",
};

const taskStatusLabels: Record<TaskStatus, string> = {
  PENDING: "Pendente",
  IN_PROGRESS: "Em andamento",
  BLOCKED: "Bloqueada",
  COMPLETED: "Concluída",
  CANCELLED: "Cancelada",
};

function StatusBadge({ status }: { status: ServiceStatus | TaskStatus }) {
  const styles: Record<ServiceStatus | TaskStatus, string> = {
    PENDING: "bg-warning/10 text-warning",
    IN_PROGRESS: "bg-info/10 text-info",
    BLOCKED: "bg-destructive/10 text-destructive",
    COMPLETED: "bg-success/10 text-success",
    CANCELLED: "bg-muted text-muted-foreground",
  };

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${styles[status]}`}>
      {serviceStatusLabels[status as ServiceStatus] ?? taskStatusLabels[status as TaskStatus]}
    </span>
  );
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Data indisponível";
  }

  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
  });
}

function SectionHeading({
  icon: Icon,
  title,
  count,
}: {
  icon: typeof Layers3;
  title: string;
  count: number;
}) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
        <h2 className="text-sm font-semibold">{title}</h2>
      </div>
      <span className="text-xs tabular-nums text-muted-foreground">{count}</span>
    </div>
  );
}

function EmptyState({ children }: { children: string }) {
  return (
    <div className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
      {children}
    </div>
  );
}

function ServiceRow({ service }: { service: DashboardService }) {
  return (
    <article className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-accent/30 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{service.title}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Responsável: {service.owner.name} · Atualizado em {formatDate(service.updatedAt)}
        </p>
      </div>
      <StatusBadge status={service.status} />
    </article>
  );
}

function TaskRow({ task }: { task: DashboardTask }) {
  return (
    <article className="rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-accent/30">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{task.title}</p>
          <p className="mt-1 truncate text-xs text-muted-foreground">
            Serviço: {task.service.title}
          </p>
        </div>
        <StatusBadge status={task.status} />
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span>{task.assignedTo ? `Atribuída a ${task.assignedTo.name}` : `Criada por ${task.creator.name}`}</span>
        {task.deliveryDate && <span>Entrega: {formatDate(task.deliveryDate)}</span>}
      </div>
    </article>
  );
}

function NoteRow({ note }: { note: DashboardNote }) {
  const entityLabels = {
    users: "Usuário",
    tasks: "Tarefa",
    services: "Serviço",
  };

  return (
    <article className="rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-accent/30">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 truncate text-sm font-medium">{note.title}</p>
        <span className="shrink-0 text-xs text-muted-foreground">{formatDate(note.updatedAt)}</span>
      </div>
      <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{note.content}</p>
      <p className="mt-3 text-xs text-muted-foreground">
        Referência: {entityLabels[note.entityTable]}
      </p>
    </article>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-label="Carregando dashboard" role="status">
      <div className="grid gap-3 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="h-28 animate-pulse rounded-xl border border-border bg-card" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {[1, 2].map((item) => (
          <div key={item} className="h-64 animate-pulse rounded-xl border border-border bg-card" />
        ))}
      </div>
    </div>
  );
}

export function HomePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const dashboardQuery = useDashboard();

  async function handleLogout() {
    setIsLoggingOut(true);

    try {
      await logout();
    } catch {
      // AuthProvider clears the local token even if the API is unavailable.
    } finally {
      navigate("/login", { replace: true });
    }
  }

  const data = dashboardQuery.data;
  const services = data
    ? [...data.services.pending, ...data.services.inProgress, ...data.services.completed, ...data.services.cancelled]
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    : [];
  const tasks = data
    ? [...data.tasks.pending, ...data.tasks.inProgress, ...data.tasks.blocked, ...data.tasks.completed, ...data.tasks.cancelled]
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    : [];
  const notes = data?.notes ?? [];
  const activeTasks = tasks.filter((task) => task.status !== "COMPLETED" && task.status !== "CANCELLED").length;

  return (
    <main className="min-h-svh bg-background">
      <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-border bg-background/95 px-page backdrop-blur">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Layers3 className="size-4" aria-hidden="true" />
          </div>
          <span className="text-sm font-semibold tracking-tight">Services API</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-muted-foreground sm:inline">{user?.name}</span>
          <Button variant="ghost" size="sm" onClick={handleLogout} disabled={isLoggingOut}>
            <LogOut className="size-4" aria-hidden="true" />
            Sair
          </Button>
        </div>
      </header>

      <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <section className="flex flex-col gap-2">
          <p className="text-sm font-medium text-primary">Visão geral</p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Olá, {user?.name?.split(" ")[0] ?? "bem-vindo"}.
          </h1>
          <p className="text-sm text-muted-foreground">
            Acompanhe os serviços, tarefas e anotações disponíveis para seu perfil.
          </p>
        </section>

        {dashboardQuery.isPending ? (
          <DashboardSkeleton />
        ) : dashboardQuery.isError ? (
          <section className="rounded-xl border border-destructive/30 bg-destructive/5 p-6">
            <p className="text-sm font-medium text-destructive">Não foi possível carregar o dashboard.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {dashboardQuery.error instanceof ApiError
                ? dashboardQuery.error.message
                : "Verifique sua conexão e tente novamente."}
            </p>
            <Button variant="outline" size="sm" className="mt-4" onClick={() => void dashboardQuery.refetch()}>
              <RefreshCw className="size-4" aria-hidden="true" />
              Tentar novamente
            </Button>
          </section>
        ) : data ? (
          <>
            <section className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">Serviços visíveis</p>
                  <Layers3 className="size-4 text-info" aria-hidden="true" />
                </div>
                <p className="mt-3 text-3xl font-semibold tabular-nums">{services.length}</p>
                <p className="mt-1 text-xs text-muted-foreground">Conforme suas permissões</p>
              </div>
              <div className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">Tarefas em aberto</p>
                  <ClipboardList className="size-4 text-warning" aria-hidden="true" />
                </div>
                <p className="mt-3 text-3xl font-semibold tabular-nums">{activeTasks}</p>
                <p className="mt-1 text-xs text-muted-foreground">Pendentes, em andamento ou bloqueadas</p>
              </div>
              <div className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">Anotações</p>
                  <FileText className="size-4 text-success" aria-hidden="true" />
                </div>
                <p className="mt-3 text-3xl font-semibold tabular-nums">{notes.length}</p>
                <p className="mt-1 text-xs text-muted-foreground">Associadas ao seu usuário</p>
              </div>
            </section>

            <section className="grid gap-8 lg:grid-cols-2">
              <div className="min-w-0">
                <SectionHeading icon={Layers3} title="Serviços recentes" count={services.length} />
                <div className="space-y-3">
                  {services.length ? services.slice(0, 4).map((service) => (
                    <ServiceRow key={service.id} service={service} />
                  )) : <EmptyState>Nenhum serviço disponível para seu perfil.</EmptyState>}
                </div>
              </div>

              <div className="min-w-0">
                <SectionHeading icon={Activity} title="Tarefas recentes" count={tasks.length} />
                <div className="space-y-3">
                  {tasks.length ? tasks.slice(0, 5).map((task) => (
                    <TaskRow key={task.id} task={task} />
                  )) : <EmptyState>Nenhuma tarefa disponível para seu perfil.</EmptyState>}
                </div>
              </div>

              <div className="min-w-0 lg:col-span-2">
                <SectionHeading icon={FileText} title="Anotações recentes" count={notes.length} />
                <div className="grid gap-3 md:grid-cols-2">
                  {notes.length ? notes.slice(0, 4).map((note) => (
                    <NoteRow key={note.id} note={note} />
                  )) : <EmptyState>Nenhuma anotação encontrada.</EmptyState>}
                </div>
              </div>
            </section>
          </>
        ) : (
          <EmptyState>Não há dados disponíveis no momento.</EmptyState>
        )}

        <footer className="flex items-center gap-2 border-t border-border pt-5 text-xs text-muted-foreground">
          <CheckCircle2 className="size-3.5 text-success" aria-hidden="true" />
          Dados apresentados de acordo com as permissões da sua conta.
        </footer>
      </div>
    </main>
  );
}
