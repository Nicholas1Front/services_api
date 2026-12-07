import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Check, ChevronRight, KeyRound, Layers3, LayoutDashboard, LoaderCircle, Mail, Menu, PencilLine, ShieldCheck, UserRound, X } from "lucide-react";
import { ApiError } from "@/api/api.error";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import type { UserRole } from "@/modules/auth/types/auth.types";
import { useUpdateOwnUser } from "@/modules/users/hooks/use-users";
import type { UpdateOwnUserInput } from "@/modules/users/types/user.types";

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
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("");
}

function ProfileField({ icon: Icon, label, value, description }: {
  icon: typeof UserRound; label: string; value: string; description: string;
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
      <p className="break-all text-sm font-medium text-foreground sm:pl-2">{value}</p>
    </div>
  );
}

function EditProfileDialog({ open, onOpenChange, initialName, initialEmail, isPending, error, onSubmit }: {
  open: boolean; onOpenChange: (open: boolean) => void; initialName: string; initialEmail: string;
  isPending: boolean; error: string | null; onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");

  function handleOpenChange(nextOpen: boolean) {
    if (isPending && !nextOpen) return;
    if (nextOpen) {
      setName(initialName);
      setEmail(initialEmail);
      setPassword("");
      setConfirmation("");
    }
    onOpenChange(nextOpen);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    if (password && password !== confirmation) return;
    onSubmit(event);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[min(90svh,760px)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar perfil</DialogTitle>
          <DialogDescription>
            Atualize seus dados de acesso. Seu papel de usuário não pode ser alterado por esta tela.
          </DialogDescription>
        </DialogHeader>
        <form id="edit-profile-form" className="space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label htmlFor="profile-name" className="text-sm font-medium">Nome completo</label>
            <input id="profile-name" name="name" autoComplete="name" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30" />
          </div>
          <div className="space-y-2">
            <label htmlFor="profile-email" className="text-sm font-medium">Email</label>
            <input id="profile-email" name="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30" />
          </div>
          <div className="space-y-3 rounded-lg border border-border bg-muted/25 p-4">
            <div className="flex items-start gap-2.5">
              <KeyRound className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium">Alterar senha</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">Deixe os campos em branco para manter sua senha atual.</p>
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="profile-password" className="text-sm font-medium">Nova senha</label>
              <input id="profile-password" name="new-password" type="password" autoComplete="new-password" minLength={8} maxLength={72} value={password} onChange={(event) => setPassword(event.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30" />
            </div>
            <div className="space-y-2">
              <label htmlFor="profile-password-confirmation" className="text-sm font-medium">Confirmar nova senha</label>
              <input id="profile-password-confirmation" name="new-password-confirmation" type="password" autoComplete="new-password" minLength={8} maxLength={72} value={confirmation} onChange={(event) => setConfirmation(event.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30" />
              {(password || confirmation) && password !== confirmation && (
                <p className="text-xs text-destructive" role="alert">As senhas não coincidem.</p>
              )}
            </div>
          </div>
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2.5 text-sm text-destructive" role="alert">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" /><p>{error}</p>
            </div>
          )}
        </form>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={isPending}>Cancelar</Button>
          <Button type="submit" form="edit-profile-form" disabled={isPending}>
            {isPending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />}
            {isPending ? "Salvando..." : "Salvar alterações"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ProfilePage() {
  const { user } = useAuth();
  const updateOwnUser = useUpdateOwnUser();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!user) return null;

  function openEditDialog() {
    setFormError(null);
    setSuccessMessage(null);
    setIsEditOpen(true);
  }

  async function handleProfileUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const password = String(formData.get("new-password") ?? "");
    const confirmation = String(formData.get("new-password-confirmation") ?? "");

    if (!name || name.length > 100) {
      setFormError("Informe um nome válido com até 100 caracteres.");
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError("Informe um endereço de email válido.");
      return;
    }
    if (password) {
      if (password.length < 8) {
        setFormError("A nova senha deve ter pelo menos 8 caracteres.");
        return;
      }
      if (new TextEncoder().encode(password).length > 72) {
        setFormError("A nova senha não pode exceder 72 bytes.");
        return;
      }
      if (password !== confirmation) {
        setFormError("A confirmação da senha não corresponde.");
        return;
      }
    }

    const payload: UpdateOwnUserInput = {};
    if (name !== user.name) payload.name = name;
    if (email !== user.email) payload.email = email;
    if (password) payload.password = password;

    if (Object.keys(payload).length === 0) {
      setFormError("Nenhuma alteração foi identificada.");
      return;
    }

    setFormError(null);
    try {
      await updateOwnUser.mutateAsync(payload);
      setIsEditOpen(false);
      setSuccessMessage("Seu perfil foi atualizado.");
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "Não foi possível atualizar seu perfil. Tente novamente.");
    }
  }

  const initials = getInitials(user.name);

  return (
    <div className="min-h-svh bg-background">
      {isSidebarOpen && (
        <button type="button" className="fixed inset-0 z-30 bg-background/70 backdrop-blur-[2px] md:hidden"
          onClick={() => setIsSidebarOpen(false)} aria-label="Fechar menu de navegação" />
      )}
      <aside className={`${isSidebarOpen ? "flex" : "hidden"} fixed inset-y-0 left-0 z-40 w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex`}>
        <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Layers3 className="size-[18px]" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold tracking-tight">Services API</p>
            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-sidebar-foreground/55">Workspace</p>
          </div>
          <Button type="button" variant="ghost" size="icon" className="text-sidebar-foreground hover:bg-sidebar-accent md:hidden"
            onClick={() => setIsSidebarOpen(false)} aria-label="Fechar menu">
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>
        <nav className="flex-1 px-3 py-6" aria-label="Navegação principal">
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-sidebar-foreground/45">Workspace</p>
          <Link to="/dashboard" onClick={() => setIsSidebarOpen(false)}
            className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-sidebar-foreground/75 outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring">
            <LayoutDashboard className="size-4" aria-hidden="true" />Dashboard
          </Link>
        </nav>
        <div className="border-t border-sidebar-border p-4">
          <div className="flex items-center gap-3 rounded-lg border border-sidebar-border bg-sidebar-accent/45 px-2.5 py-2.5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-primary/15 text-xs font-semibold text-sidebar-primary">{initials || "U"}</div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-sidebar-foreground/55">{roleLabels[user.role]}</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="min-h-svh md:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Button type="button" variant="ghost" size="icon" className="shrink-0 md:hidden"
              onClick={() => setIsSidebarOpen(true)} aria-label="Abrir menu de navegação" aria-expanded={isSidebarOpen}>
              <Menu className="size-5" aria-hidden="true" />
            </Button>
            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Conta</p>
              <p className="truncate text-sm font-semibold">Meu perfil</p>
            </div>
          </div>
          <Link to="/dashboard" className="inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <LayoutDashboard className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Voltar ao dashboard</span><span className="sm:hidden">Dashboard</span>
          </Link>
        </header>

        <main className="mx-auto w-full max-w-screen-xl space-y-8 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
          <section className="flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Configurações da conta</p>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">Meu perfil</h1>
              <p className="text-sm leading-6 text-muted-foreground">Consulte suas informações e mantenha seus dados de acesso atualizados.</p>
            </div>
            <Button onClick={openEditDialog} className="shrink-0"><PencilLine className="size-4" aria-hidden="true" />Editar perfil</Button>
          </section>

          {successMessage && (
            <div className="flex items-center gap-2 rounded-lg border border-success/25 bg-success/5 px-4 py-3 text-sm text-success" role="status">
              <Check className="size-4 shrink-0" aria-hidden="true" /><p className="flex-1">{successMessage}</p>
              <button type="button" className="rounded p-1 text-success/80 transition-colors hover:bg-success/10 hover:text-success"
                onClick={() => setSuccessMessage(null)} aria-label="Dispensar mensagem"><X className="size-4" aria-hidden="true" /></button>
            </div>
          )}

          <section className="grid gap-6 lg:grid-cols-[minmax(240px,0.72fr)_minmax(0,1.6fr)]">
            <aside className="space-y-4">
              <div className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-center gap-4">
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-lg font-semibold tracking-tight text-primary">{initials || "U"}</div>
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold">{user.name}</h2>
                    <p className="mt-1 truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </div>
                <div className="mt-5 border-t border-border pt-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Papel no workspace</p>
                  <div className="mt-2 inline-flex items-center gap-2 rounded-md border border-primary/20 bg-primary/5 px-2.5 py-1.5 text-xs font-medium text-primary">
                    <ShieldCheck className="size-3.5" aria-hidden="true" />{roleLabels[user.role]}
                  </div>
                  <p className="mt-3 text-xs leading-5 text-muted-foreground">Seu papel define as permissões disponíveis no sistema e só pode ser alterado por um administrador em outro perfil.</p>
                </div>
              </div>
              <div className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-center gap-2.5"><KeyRound className="size-4 text-muted-foreground" aria-hidden="true" /><h2 className="text-sm font-semibold">Segurança</h2></div>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">Mantenha seu email atualizado e utilize uma senha forte para proteger o acesso à conta.</p>
                <button type="button" onClick={openEditDialog} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  Alterar dados de acesso<ChevronRight className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </aside>

            <section className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
                <div><h2 className="text-sm font-semibold">Informações pessoais</h2><p className="mt-1 text-xs text-muted-foreground">Dados vinculados à sua conta autenticada.</p></div>
                <UserRound className="size-4 text-muted-foreground" aria-hidden="true" />
              </div>
              <div className="divide-y divide-border px-5">
                <ProfileField icon={UserRound} label="Nome completo" value={user.name} description="Como você é identificado no sistema" />
                <ProfileField icon={Mail} label="Email" value={user.email} description="Utilizado para identificar sua conta" />
                <ProfileField icon={ShieldCheck} label="Papel de acesso" value={roleLabels[user.role]} description="Definido por um administrador" />
              </div>
              <div className="flex flex-col gap-3 border-t border-border bg-muted/20 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-5 text-muted-foreground">Precisa corrigir alguma informação? Você pode editar nome, email ou senha.</p>
                <Button variant="outline" size="sm" onClick={openEditDialog}><PencilLine className="size-3.5" aria-hidden="true" />Editar informações</Button>
              </div>
            </section>
          </section>
          <footer className="flex items-center gap-2 border-t border-border pt-5 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5 shrink-0 text-success" aria-hidden="true" />Seu papel de acesso é somente leitura nesta página.
          </footer>
        </main>
      </div>

      <EditProfileDialog key={isEditOpen ? "editing" : "closed"} open={isEditOpen}
        onOpenChange={(open) => { setIsEditOpen(open); if (!open) setFormError(null); }}
        initialName={user.name} initialEmail={user.email} isPending={updateOwnUser.isPending}
        error={formError} onSubmit={handleProfileUpdate} />
    </div>
  );
}
