import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  CheckCircle2,
  ClipboardList,
  FileText,
  Layers3,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Menu,
  RefreshCw,
  X,
  Users,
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

type DashboardStatus = ServiceStatus | TaskStatus;

const statusLabels: Record<DashboardStatus, string> = {
  PENDING: "Pendente",
  IN_PROGRESS: "Em andamento",
  BLOCKED: "Bloqueada",
  COMPLETED: "Concluído",
  CANCELLED: "Cancelado",
};

const statusStyles: Record<DashboardStatus, string> = {
  PENDING: "border-warning/20 bg-warning/10 text-warning",
  IN_PROGRESS: "border-info/20 bg-info/10 text-info",
  BLOCKED: "border-destructive/20 bg-destructive/10 text-destructive",
  COMPLETED: "border-success/20 bg-success/10 text-success",
  CANCELLED: "border-border bg-muted text-muted-foreground",
};

const noteEntityLabels: Record<DashboardNote["entityTable"], string> = {
  users: "Usuário",
  tasks: "Tarefa",
  services: "Serviço",
};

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

function StatusBadge({ status }: { status: DashboardStatus }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-md border px-2 py-1 text-xs font-medium ${statusStyles[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  description,
}: {
  icon: typeof Layers3;
  label: string;
  value: number;
  description: string;
}) {
  return (
    <article className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
      </div>
      <p className="mt-4 text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
      <p className="mt-1.5 text-xs leading-5 text-muted-foreground">{description}</p>
    </article>
  );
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
    <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3.5">
      <div className="flex min-w-0 items-center gap-2.5">
        <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <h2 className="truncate text-sm font-semibold">{title}</h2>
      </div>
      <span className="shrink-0 rounded-md bg-muted px-2 py-1 text-xs tabular-nums text-muted-foreground">
        {count}
      </span>
    </header>
  );
}

function EmptyState({ children }: { children: string }) {
  return (
    <div className="px-4 py-8 text-center text-sm text-muted-foreground">
      {children}
    </div>
  );
}

function ServiceRow({ service }: { service: DashboardService }) {
  return (
    <li><Link to={"/services/" + service.id} className="block px-4 py-3.5 outline-none transition-colors hover:bg-muted/30 focus-visible:bg-muted/30 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{service.title}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Responsável: {service.owner.name}
            <span className="px-1.5 text-border" aria-hidden="true">/</span>
            Atualizado em {formatDate(service.updatedAt)}
          </p>
        </div>
        <StatusBadge status={service.status} />
      </div>
    </Link></li>
  );
}

function TaskRow({ task }: { task: DashboardTask }) {
  return (
    <li><Link to={"/tasks/" + task.id} className="block px-4 py-3.5 outline-none transition-colors hover:bg-muted/30 focus-visible:bg-muted/30 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{task.title}</p>
          <p className="mt-1 truncate text-xs text-muted-foreground">
            Serviço relacionado
          </p>
        </div>
        <StatusBadge status={task.status} />
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span>
          {task.assignedTo
            ? `Atribuída a ${task.assignedTo.name}`
            : `Criada por ${task.creator.name}`}
        </span>
        {task.deliveryDate && <span>Entrega: {formatDate(task.deliveryDate)}</span>}
      </div>
    </Link></li>
  );
}

function NoteRow({ note }: { note: DashboardNote }) {
  return (
    <li><Link to={"/notes/" + note.id} className="block px-4 py-3.5 outline-none transition-colors hover:bg-muted/30 focus-visible:bg-muted/30 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between">
        <p className="min-w-0 text-sm font-medium">{note.title}</p>
        <span className="shrink-0 text-xs text-muted-foreground">
          {formatDate(note.updatedAt)}
        </span>
      </div>
      <p className="mt-1.5 line-clamp-2 break-words text-sm leading-6 text-muted-foreground">
        {note.content}
      </p>
      <p className="mt-2 text-xs text-muted-foreground">
        Referência: {noteEntityLabels[note.entityTable]}
      </p>
    </Link></li>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Carregando dashboard">
      <div className="grid gap-3 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-32 animate-pulse rounded-xl border border-border bg-card"
          />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        {[1, 2].map((item) => (
          <div
            key={item}
            className="h-72 animate-pulse rounded-xl border border-border bg-card"
          />
        ))}
      </div>
    </div>
  );
}

export function HomePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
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
    ? [
        ...data.services.pending,
        ...data.services.inProgress,
        ...data.services.completed,
        ...data.services.cancelled,
      ].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    : [];
  const tasks = data
    ? [
        ...data.tasks.pending,
        ...data.tasks.inProgress,
        ...data.tasks.blocked,
        ...data.tasks.completed,
        ...data.tasks.cancelled,
      ].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    : [];
  const notes = data?.notes ?? [];
  const activeTasks = tasks.filter(
    (task) => task.status !== "COMPLETED" && task.status !== "CANCELLED",
  ).length;
  const firstName = user?.name?.trim().split(/\s+/)[0] ?? "bem-vindo";

  return (
    <div className="min-h-svh bg-background">
      {isSidebarOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 animate-in fade-in-0 duration-150 bg-background/70 backdrop-blur-[2px] md:hidden"
          onClick={() => setIsSidebarOpen(false)}
          aria-label="Fechar menu de navegação"
        />
      )}

      <aside
        className={`${isSidebarOpen ? "flex animate-in slide-in-from-left duration-200" : "hidden"} fixed inset-y-0 left-0 z-40 w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex md:animate-none`}
      >
        <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Layers3 className="size-[18px]" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold tracking-tight">Services API</p>
            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-sidebar-foreground/55">
              Workspace
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-sidebar-foreground hover:bg-sidebar-accent md:hidden"
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Fechar menu"
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>

        <nav className="flex-1 px-3 py-6" aria-label="Navegação principal">
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-sidebar-foreground/45">
            Workspace
          </p>
          <Link
            to="/dashboard"
            onClick={() => setIsSidebarOpen(false)}
            aria-current="page"
            className="flex h-10 items-center gap-3 rounded-lg bg-sidebar-accent px-3 text-sm font-medium text-sidebar-accent-foreground outline-none ring-sidebar-ring transition-colors focus-visible:ring-2"
          >
            <LayoutDashboard className="size-4" aria-hidden="true" />
            Dashboard
          </Link>
          <Link to="/services" onClick={() => setIsSidebarOpen(false)} className="mt-1 flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-sidebar-foreground/75 outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"><Layers3 className="size-4" aria-hidden="true" />Services</Link>
          <Link to="/tasks" onClick={() => setIsSidebarOpen(false)} className="mt-1 flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-sidebar-foreground/75 outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"><Activity className="size-4" aria-hidden="true" />Tasks</Link>
          <Link to="/notes" onClick={() => setIsSidebarOpen(false)} className="mt-1 flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-sidebar-foreground/75 outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"><FileText className="size-4" aria-hidden="true" />Notes</Link>
          {user?.role === "ADMIN" && (
            <Link
              to="/users"
              onClick={() => setIsSidebarOpen(false)}
              className="mt-1 flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-sidebar-foreground/75 outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            >
              <Users className="size-4" aria-hidden="true" />
              Usuários
            </Link>
          )}
        </nav>

        <div className="border-t border-sidebar-border p-4">
          <Link
            to="/profile"
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Abrir meu perfil"
            className="flex items-center gap-3 rounded-lg px-2 py-2 outline-none transition-colors hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-xs font-semibold text-sidebar-accent-foreground">
              {user?.name?.charAt(0).toUpperCase() ?? "U"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{user?.name ?? "Usuário"}</p>
              <p className="truncate text-xs text-sidebar-foreground/55">
                {user?.role ?? "Conta autenticada"}
              </p>
            </div>
            <span className="text-xs text-sidebar-foreground/50">Perfil</span>
          </Link>
        </div>
      </aside>

      <div className="min-h-svh md:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="shrink-0 md:hidden"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Abrir menu de navegação"
              aria-expanded={isSidebarOpen}
            >
              <Menu className="size-5" aria-hidden="true" />
            </Button>
            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                Workspace
              </p>
              <p className="truncate text-sm font-semibold">Dashboard</p>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="shrink-0"
          >
            {isLoggingOut ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="size-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {isLoggingOut ? "Saindo..." : "Sair"}
            </span>
          </Button>
        </header>

        <main className="mx-auto w-full max-w-screen-2xl space-y-7 px-4 py-7 sm:px-6 sm:py-8 lg:px-8">
          <section className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
              Visão geral
            </p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">
              Olá, {firstName}.
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              Acompanhe os serviços, tarefas e anotações disponíveis para sua conta.
            </p>
          </section>

          {dashboardQuery.isPending ? (
            <DashboardSkeleton />
          ) : dashboardQuery.isError ? (
            <section className="rounded-xl border border-destructive/30 bg-destructive/5 p-5 sm:p-6">
              <p className="text-sm font-semibold text-destructive">
                Não foi possível carregar o dashboard.
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {dashboardQuery.error instanceof ApiError
                  ? dashboardQuery.error.message
                  : "Verifique sua conexão e tente novamente."}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => void dashboardQuery.refetch()}
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                Tentar novamente
              </Button>
            </section>
          ) : data ? (
            <>
              <section className="grid gap-3 sm:grid-cols-3" aria-label="Resumo">
                <MetricCard
                  icon={Layers3}
                  label="Serviços visíveis"
                  value={services.length}
                  description="Registros disponíveis conforme suas permissões"
                />
                <MetricCard
                  icon={ClipboardList}
                  label="Tarefas em aberto"
                  value={activeTasks}
                  description="Pendentes, em andamento ou bloqueadas"
                />
                <MetricCard
                  icon={FileText}
                  label="Anotações"
                  value={notes.length}
                  description="Anotações disponíveis para sua conta"
                />
              </section>

              <section className="grid gap-6 xl:grid-cols-2" aria-label="Atividade recente">
                <section className="min-w-0 overflow-hidden rounded-xl border border-border bg-card">
                  <SectionHeading
                    icon={Layers3}
                    title="Serviços recentes"
                    count={services.length}
                  />
                  {services.length ? (
                    <ul className="divide-y divide-border">
                      {services.slice(0, 4).map((service) => (
                        <ServiceRow key={service.id} service={service} />
                      ))}
                    </ul>
                  ) : (
                    <EmptyState>Nenhum serviço disponível para seu perfil.</EmptyState>
                  )}
                </section>

                <section className="min-w-0 overflow-hidden rounded-xl border border-border bg-card">
                  <SectionHeading
                    icon={Activity}
                    title="Tarefas recentes"
                    count={tasks.length}
                  />
                  {tasks.length ? (
                    <ul className="divide-y divide-border">
                      {tasks.slice(0, 5).map((task) => (
                        <TaskRow key={task.id} task={task} />
                      ))}
                    </ul>
                  ) : (
                    <EmptyState>Nenhuma tarefa disponível para seu perfil.</EmptyState>
                  )}
                </section>

                <section className="min-w-0 overflow-hidden rounded-xl border border-border bg-card xl:col-span-2">
                  <SectionHeading
                    icon={FileText}
                    title="Anotações recentes"
                    count={notes.length}
                  />
                  {notes.length ? (
                    <ul className="divide-y divide-border">
                      {notes.slice(0, 4).map((note) => (
                        <NoteRow key={note.id} note={note} />
                      ))}
                    </ul>
                  ) : (
                    <EmptyState>Nenhuma anotação encontrada.</EmptyState>
                  )}
                </section>
              </section>
            </>
          ) : (
            <section className="rounded-xl border border-border bg-card">
              <EmptyState>Não há dados disponíveis no momento.</EmptyState>
            </section>
          )}

          <footer className="flex items-center gap-2 border-t border-border pt-5 text-xs text-muted-foreground">
            <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />
            Dados apresentados de acordo com as permissões da sua conta.
          </footer>
        </main>
      </div>
    </div>
  );
}
