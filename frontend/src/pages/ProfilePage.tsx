import { useState } from "react";
import {
  Check,
  ChevronRight,
  KeyRound,
  Mail,
  PencilLine,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { WorkspaceLayout } from "@/components/layout/WorkspaceLayout";
import { EditOwnProfileDialog } from "@/modules/users/components/EditOwnProfileDialog";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import type { UserRole } from "@/modules/auth/types/auth.types";

const roleLabels: Record<UserRole, string> = {
  ADMIN: "Administrador",
  DEVELOPER: "Desenvolvedor",
  DESIGNER: "Designer",
  MARKETING: "Marketing",
  QA: "Qualidade (QA)",
  FINANCE: "Financeiro",
  SALES: "Comercial",
};

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function ProfileField({
  icon: Icon,
  label,
  value,
  description,
}: {
  icon: typeof UserRound;
  label: string;
  value: string;
  description: string;
}) {
  return (
    <div className="grid gap-2 py-4 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:items-center">
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/60 text-muted-foreground">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-medium">{label}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <p className="break-all text-sm font-medium text-foreground sm:pl-2">
        {value}
      </p>
    </div>
  );
}

export function ProfilePage() {
  const { user } = useAuth();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!user) {
    return null;
  }

  function openEditDialog() {
    setSuccessMessage(null);
    setIsEditOpen(true);
  }

  const initials = getInitials(user.name);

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
            <p className="truncate text-sm font-semibold tracking-tight">
              Services API
            </p>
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
            className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-sidebar-foreground/75 outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            <LayoutDashboard className="size-4" aria-hidden="true" />
            Dashboard
          </Link>
          {user.role === "ADMIN" && (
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
          <div className="flex items-center gap-3 rounded-lg border border-sidebar-border bg-sidebar-accent/45 px-2.5 py-2.5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-primary/15 text-xs font-semibold text-sidebar-primary">
              {initials || "U"}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-sidebar-foreground/55">
                {roleLabels[user.role]}
              </p>
            </div>
          </div>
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
                Conta
              </p>
              <p className="truncate text-sm font-semibold">Meu perfil</p>
            </div>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <LayoutDashboard className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Voltar ao dashboard</span>
            <span className="sm:hidden">Dashboard</span>
          </Link>
        </header>

        <main className="mx-auto w-full max-w-screen-xl space-y-8 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
    <WorkspaceLayout title="Meu perfil" eyebrow="Conta">
      <div className="mx-auto w-full max-w-screen-xl space-y-8">

          <section className="flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                Configurações da conta
              </p>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">
                Meu perfil
              </h1>
              <p className="text-sm leading-6 text-muted-foreground">
                Consulte suas informações e mantenha seus dados de acesso atualizados.
              </p>
            </div>
            <Button onClick={openEditDialog} className="shrink-0">
              <PencilLine className="size-4" aria-hidden="true" />
              Editar perfil
            </Button>
          </section>

          {successMessage && (
            <div
              className="flex items-center gap-2 rounded-lg border border-success/25 bg-success/5 px-4 py-3 text-sm text-success"
              role="status"
            >
              <Check className="size-4 shrink-0" aria-hidden="true" />
              <p className="flex-1">{successMessage}</p>
              <button
                type="button"
                className="rounded p-1 text-success/80 transition-colors hover:bg-success/10 hover:text-success"
                onClick={() => setSuccessMessage(null)}
                aria-label="Dispensar mensagem"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <section className="grid gap-6 lg:grid-cols-[minmax(240px,0.72fr)_minmax(0,1.6fr)]">
            <aside className="space-y-4">
              <div className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-center gap-4">
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-lg font-semibold tracking-tight text-primary">
                    {initials || "U"}
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold">{user.name}</h2>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>
                <div className="mt-5 border-t border-border pt-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Papel no workspace
                  </p>
                  <div className="mt-2 inline-flex items-center gap-2 rounded-md border border-primary/20 bg-primary/5 px-2.5 py-1.5 text-xs font-medium text-primary">
                    <ShieldCheck className="size-3.5" aria-hidden="true" />
                    {roleLabels[user.role]}
                  </div>
                  <p className="mt-3 text-xs leading-5 text-muted-foreground">
                    Seu papel define as permissões disponíveis no sistema e só pode ser alterado por um administrador em outro perfil.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-center gap-2.5">
                  <KeyRound className="size-4 text-muted-foreground" aria-hidden="true" />
                  <h2 className="text-sm font-semibold">Segurança</h2>
                </div>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Mantenha seu email atualizado e utilize uma senha forte para proteger o acesso à conta.
                </p>
                <button
                  type="button"
                  onClick={openEditDialog}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Alterar dados de acesso
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </aside>

            <section className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
                <div>
                  <h2 className="text-sm font-semibold">Informações pessoais</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Dados vinculados à sua conta autenticada.
                  </p>
                </div>
                <UserRound className="size-4 text-muted-foreground" aria-hidden="true" />
              </div>
              <div className="divide-y divide-border px-5">
                <ProfileField
                  icon={UserRound}
                  label="Nome completo"
                  value={user.name}
                  description="Como você é identificado no sistema"
                />
                <ProfileField
                  icon={Mail}
                  label="Email"
                  value={user.email}
                  description="Utilizado para identificar sua conta"
                />
                <ProfileField
                  icon={ShieldCheck}
                  label="Papel de acesso"
                  value={roleLabels[user.role]}
                  description="Definido por um administrador"
                />
              </div>
              <div className="flex flex-col gap-3 border-t border-border bg-muted/20 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-5 text-muted-foreground">
                  Precisa corrigir alguma informação? Você pode editar nome, email ou senha.
                </p>
                <Button variant="outline" size="sm" onClick={openEditDialog}>
                  <PencilLine className="size-3.5" aria-hidden="true" />
                  Editar informações
                </Button>
              </div>
            </section>
          </section>

          <footer className="flex items-center gap-2 border-t border-border pt-5 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5 shrink-0 text-success" aria-hidden="true" />
            Seu papel de acesso é somente leitura nesta página.
          </footer>
      </div>
      <EditOwnProfileDialog
        key={isEditOpen ? "editing" : "closed"}
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        initialName={user.name}
        initialEmail={user.email}
        onSuccess={() => setSuccessMessage("Seu perfil foi atualizado.")}
      />
    </WorkspaceLayout>
  );
}
