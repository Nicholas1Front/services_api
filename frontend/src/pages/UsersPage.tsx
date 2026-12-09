import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Check,
  CirclePlus,
  LayoutDashboard,
  Layers3,
  FileText,
  Activity,
  LoaderCircle,
  LogOut,
  Menu,
  PencilLine,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { ApiError } from "@/api/api.error";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { RoleGate } from "@/components/shared/RoleGate";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { useDeleteUser, useUsers } from "@/modules/users/hooks/use-users";
import { UserFormDialog } from "@/modules/users/components/UserFormDialog";
import type { User, UserFilters } from "@/modules/users/types/user.types";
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

const roleStyles: Record<UserRole, string> = {
  ADMIN: "border-primary/25 bg-primary/10 text-primary",
  DEVELOPER: "border-info/20 bg-info/10 text-info",
  DESIGNER: "border-border bg-muted text-muted-foreground",
  MARKETING: "border-border bg-muted text-muted-foreground",
  QA: "border-border bg-muted text-muted-foreground",
  FINANCE: "border-border bg-muted text-muted-foreground",
  SALES: "border-border bg-muted text-muted-foreground",
};

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Data indisponível";

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function UsersTableSkeleton() {
  return (
    <div className="divide-y divide-border" role="status" aria-label="Carregando usuários">
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="flex items-center gap-4 px-5 py-4">
          <div className="size-9 animate-pulse rounded-full bg-muted" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-3 w-40 animate-pulse rounded bg-muted" />
            <div className="h-2.5 w-56 max-w-full animate-pulse rounded bg-muted" />
          </div>
          <div className="hidden h-6 w-24 animate-pulse rounded bg-muted sm:block" />
          <div className="h-8 w-16 animate-pulse rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}

export function UsersPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "">("");
  const [filters, setFilters] = useState<UserFilters>({ page: 1, limit: 10 });
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const usersQuery = useUsers(filters);
  const deleteMutation = useDeleteUser();
  const users = usersQuery.data?.users ?? [];
  const pagination = usersQuery.data?.pagination;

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

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = searchText.trim();
    const nextFilters: UserFilters = { page: 1, limit: filters.limit };

    if (value) {
      if (value.includes("@")) nextFilters.email = value;
      else nextFilters.name = value;
    }

    if (roleFilter) nextFilters.role = roleFilter;
    setFilters(nextFilters);
    setSuccessMessage(null);
    setActionError(null);
  }

  function handleRoleFilter(value: UserRole | "") {
    setRoleFilter(value);
    const searchValue = searchText.trim();
    const nextFilters: UserFilters = { page: 1, limit: filters.limit };

    if (searchValue) {
      if (searchValue.includes("@")) nextFilters.email = searchValue;
      else nextFilters.name = searchValue;
    }

    if (value) nextFilters.role = value;
    setFilters(nextFilters);
    setSuccessMessage(null);
    setActionError(null);
  }

  function openCreateDialog() {
    setEditingUser(null);
    setIsFormOpen(true);
    setSuccessMessage(null);
    setActionError(null);
  }

  function openEditDialog(target: User) {
    setEditingUser(target);
    setIsFormOpen(true);
    setSuccessMessage(null);
    setActionError(null);
  }

  async function handleDelete() {
    if (!deletingUser || deletingUser.id === user?.id) return;

    try {
      const shouldReturnToPreviousPage = users.length === 1 && (filters.page ?? 1) > 1;
      await deleteMutation.mutateAsync(deletingUser.id);
      setDeletingUser(null);
      if (shouldReturnToPreviousPage) {
        setFilters((current) => ({
          ...current,
          page: Math.max(1, (current.page ?? 1) - 1),
        }));
      }
      setSuccessMessage("Usuário excluído com sucesso.");
      setActionError(null);
    } catch (error) {
      setActionError(
        error instanceof ApiError
          ? error.message
          : "Não foi possível excluir o usuário. Tente novamente.",
      );
    }
  }

  const firstItem = pagination && pagination.total > 0
    ? (pagination.page - 1) * pagination.limit + 1
    : 0;
  const lastItem = pagination
    ? Math.min(pagination.page * pagination.limit, pagination.total)
    : 0;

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

      <aside className={`${isSidebarOpen ? "flex animate-in slide-in-from-left duration-200" : "hidden"} fixed inset-y-0 left-0 z-40 w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex md:animate-none`}>
        <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Users className="size-[18px]" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold tracking-tight">Services API</p>
            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-sidebar-foreground/55">Workspace</p>
          </div>
          <Button type="button" variant="ghost" size="icon" className="text-sidebar-foreground hover:bg-sidebar-accent md:hidden" onClick={() => setIsSidebarOpen(false)} aria-label="Fechar menu">
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-6" aria-label="Navegação principal">
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-sidebar-foreground/45">Workspace</p>
          <Link to="/dashboard" onClick={() => setIsSidebarOpen(false)} className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-sidebar-foreground/75 outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring">
            <LayoutDashboard className="size-4" aria-hidden="true" />
            Dashboard
          </Link>
          <Link to="/services" onClick={() => setIsSidebarOpen(false)} className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-sidebar-foreground/75 outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"><Layers3 className="size-4" />Services</Link>
          <Link to="/tasks" onClick={() => setIsSidebarOpen(false)} className="mt-1 flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-sidebar-foreground/75 outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"><Activity className="size-4" />Tasks</Link>
          <Link to="/notes" onClick={() => setIsSidebarOpen(false)} className="mt-1 flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-sidebar-foreground/75 outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"><FileText className="size-4" />Notes</Link>
          <Link to="/users" onClick={() => setIsSidebarOpen(false)} aria-current="page" className="flex h-10 items-center gap-3 rounded-lg bg-sidebar-accent px-3 text-sm font-medium text-sidebar-accent-foreground outline-none ring-sidebar-ring focus-visible:ring-2">
            <Users className="size-4" aria-hidden="true" />
            Usuários
          </Link>
        </nav>

        <div className="border-t border-sidebar-border p-4">
          <Link to="/profile" onClick={() => setIsSidebarOpen(false)} aria-label="Abrir meu perfil" className="flex items-center gap-3 rounded-lg px-2 py-2 outline-none transition-colors hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-xs font-semibold text-sidebar-accent-foreground">{user?.name ? getInitials(user.name) : "U"}</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{user?.name ?? "Usuário"}</p>
              <p className="truncate text-xs text-sidebar-foreground/55">{user?.role ?? "Conta autenticada"}</p>
            </div>
            <span className="text-xs text-sidebar-foreground/50">Perfil</span>
          </Link>
        </div>
      </aside>

      <div className="min-h-svh md:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Button type="button" variant="ghost" size="icon" className="shrink-0 md:hidden" onClick={() => setIsSidebarOpen(true)} aria-label="Abrir menu de navegação" aria-expanded={isSidebarOpen}>
              <Menu className="size-5" aria-hidden="true" />
            </Button>
            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Administração</p>
              <p className="truncate text-sm font-semibold">Usuários</p>
            </div>
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={handleLogout} disabled={isLoggingOut} className="shrink-0">
            {isLoggingOut ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <LogOut className="size-4" aria-hidden="true" />}
            <span className="hidden sm:inline">{isLoggingOut ? "Saindo..." : "Sair"}</span>
          </Button>
        </header>

        <main className="mx-auto w-full max-w-screen-2xl space-y-7 px-4 py-7 sm:px-6 sm:py-8 lg:px-8">
          <section className="flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Controle de acesso</p>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">Usuários</h1>
              <p className="text-sm leading-6 text-muted-foreground">Gerencie as contas e os papéis de acesso deste workspace.</p>
            </div>
            <RoleGate allowedRoles={["ADMIN"]}>
              <Button onClick={openCreateDialog} className="shrink-0">
                <CirclePlus className="size-4" aria-hidden="true" />
                Novo usuário
              </Button>
            </RoleGate>
          </section>

          {(successMessage || actionError) && (
            <div className={`flex items-start gap-2 rounded-lg border px-4 py-3 text-sm ${actionError ? "border-destructive/25 bg-destructive/5 text-destructive" : "border-success/25 bg-success/5 text-success"}`} role={actionError ? "alert" : "status"}>
              {actionError ? <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> : <Check className="mt-0.5 size-4 shrink-0" aria-hidden="true" />}
              <p className="flex-1">{actionError ?? successMessage}</p>
              <button type="button" className="rounded p-1 opacity-75 transition-opacity hover:opacity-100" onClick={() => { setActionError(null); setSuccessMessage(null); }} aria-label="Dispensar mensagem">
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <section className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="border-b border-border bg-muted/10 px-4 py-4 sm:px-5">
              <form onSubmit={handleSearch} className="flex flex-col gap-3 lg:flex-row lg:items-end">
                <div className="min-w-0 flex-1 space-y-2">
                  <label htmlFor="users-search" className="text-xs font-medium text-muted-foreground">Pesquisar por nome ou email</label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                    <input id="users-search" type="search" value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Digite um nome ou endereço de email" className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30" />
                  </div>
                </div>
                <div className="w-full space-y-2 lg:w-56">
                  <label htmlFor="users-role-filter" className="text-xs font-medium text-muted-foreground">Papel de acesso</label>
                  <select id="users-role-filter" value={roleFilter} onChange={(event) => handleRoleFilter(event.target.value as UserRole | "")} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30">
                    <option value="">Todos os papéis</option>
                    {Object.entries(roleLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </div>
                <div className="flex gap-2">
                  <Button type="submit" className="flex-1 lg:flex-none">
                    <Search className="size-4" aria-hidden="true" />
                    Buscar
                  </Button>
                  <Button type="button" variant="outline" onClick={() => { setSearchText(""); setRoleFilter(""); setFilters({ page: 1, limit: 10 }); }} aria-label="Limpar filtros">
                    Limpar
                  </Button>
                </div>
              </form>
            </div>

            <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div>
                <p className="text-sm font-medium">Contas cadastradas</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{pagination ? `${pagination.total} usuário(s) encontrado(s)` : "Consulte e gerencie os acessos do workspace."}</p>
              </div>
              {usersQuery.isFetching && !usersQuery.isPending && (
                <span className="inline-flex items-center gap-2 text-xs text-muted-foreground" role="status">
                  <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
                  Atualizando lista...
                </span>
              )}
            </div>

            {usersQuery.isPending ? (
              <UsersTableSkeleton />
            ) : usersQuery.isError ? (
              <div className="px-5 py-12 text-center">
                <AlertCircle className="mx-auto size-5 text-destructive" aria-hidden="true" />
                <p className="mt-3 text-sm font-medium">Não foi possível carregar os usuários.</p>
                <p className="mt-1 text-sm text-muted-foreground">{usersQuery.error instanceof ApiError ? usersQuery.error.message : "Verifique sua conexão e tente novamente."}</p>
                <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => void usersQuery.refetch()}>
                  <RefreshCw className="size-3.5" aria-hidden="true" />
                  Tentar novamente
                </Button>
              </div>
            ) : users.length === 0 ? (
              <div className="px-5 py-14 text-center">
                <div className="mx-auto flex size-11 items-center justify-center rounded-xl border border-border bg-muted/40 text-muted-foreground">
                  <Users className="size-5" aria-hidden="true" />
                </div>
                <p className="mt-4 text-sm font-medium">{filters.name || filters.email || filters.role ? "Nenhum usuário encontrado" : "Nenhum usuário cadastrado"}</p>
                <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-muted-foreground">{filters.name || filters.email || filters.role ? "Tente ajustar os filtros ou limpar a pesquisa." : "Cadastre a primeira conta para liberar o acesso ao workspace."}</p>
                {!filters.name && !filters.email && !filters.role && (
                  <RoleGate allowedRoles={["ADMIN"]}>
                    <Button type="button" className="mt-5" onClick={openCreateDialog}>
                      <CirclePlus className="size-4" aria-hidden="true" />
                      Novo usuário
                    </Button>
                  </RoleGate>
                )}
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] border-collapse text-left">
                    <thead className="border-y border-border bg-muted/40">
                      <tr className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                        <th scope="col" className="px-5 py-3">Usuário</th>
                        <th scope="col" className="px-4 py-3">Papel</th>
                        <th scope="col" className="px-4 py-3">Criado em</th>
                        <th scope="col" className="px-5 py-3 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {users.map((item) => {
                        const isCurrentUser = item.id === user?.id;
                        return (
                          <tr key={item.id} className="transition-colors hover:bg-muted/30">
                            <td className="px-5 py-3.5">
                              <div className="flex min-w-0 items-center gap-3">
                                <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-muted/60 text-xs font-semibold text-muted-foreground">{getInitials(item.name) || "U"}</div>
                                <div className="min-w-0">
                                  <p className="flex items-center gap-2 truncate text-sm font-medium text-foreground">
                                    <span className="truncate">{item.name}</span>
                                    {isCurrentUser && <span className="shrink-0 rounded border border-primary/20 bg-primary/5 px-1.5 py-0.5 text-[10px] font-medium text-primary">Você</span>}
                                  </p>
                                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{item.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className={`inline-flex items-center rounded-md border px-2 py-1 text-xs font-medium ${roleStyles[item.role]}`}>{roleLabels[item.role]}</span>
                            </td>
                            <td className="px-4 py-3.5 text-xs text-muted-foreground">{formatDate(item.createdAt)}</td>
                            <td className="px-5 py-3.5">
                              <div className="flex items-center justify-end gap-1">
                                <RoleGate allowedRoles={["ADMIN"]}>
                                  <Button type="button" variant="ghost" size="icon" className="size-8" onClick={() => openEditDialog(item)} aria-label={`Editar usuário ${item.name}`} title="Editar usuário">
                                    <PencilLine className="size-4" aria-hidden="true" />
                                  </Button>
                                  {!isCurrentUser && (
                                    <Button type="button" variant="ghost" size="icon" className="size-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive" onClick={() => { setDeletingUser(item); setActionError(null); }} aria-label={`Excluir usuário ${item.name}`} title="Excluir usuário">
                                      <Trash2 className="size-4" aria-hidden="true" />
                                    </Button>
                                  )}
                                </RoleGate>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-col gap-3 border-t border-border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                  <p className="text-xs text-muted-foreground">
                    Exibindo <span className="font-medium tabular-nums text-foreground">{firstItem}–{lastItem}</span> de <span className="font-medium tabular-nums text-foreground">{pagination?.total ?? 0}</span> usuários
                  </p>
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span className="text-xs text-muted-foreground">Página {pagination?.page ?? 1} de {pagination?.totalPages ?? 1}</span>
                    <div className="flex gap-1">
                      <Button type="button" variant="outline" size="icon" className="size-8" disabled={!pagination || pagination.page <= 1 || usersQuery.isFetching} onClick={() => setFilters((current) => ({ ...current, page: Math.max(1, (current.page ?? 1) - 1) }))} aria-label="Página anterior">
                        <ChevronLeft className="size-4" aria-hidden="true" />
                      </Button>
                      <Button type="button" variant="outline" size="icon" className="size-8" disabled={!pagination || pagination.page >= pagination.totalPages || usersQuery.isFetching} onClick={() => setFilters((current) => ({ ...current, page: (current.page ?? 1) + 1 }))} aria-label="Próxima página">
                        <ChevronRight className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </section>

          <footer className="flex items-center gap-2 border-t border-border pt-5 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5 shrink-0 text-success" aria-hidden="true" />
            As permissões de cada operação também são validadas pelo servidor.
          </footer>
        </main>
      </div>

      <UserFormDialog
        key={`${isFormOpen ? "open" : "closed"}-${editingUser?.id ?? "new-user"}`}
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        user={editingUser}
        onSuccess={setSuccessMessage}
      />

      <ConfirmDialog
        open={Boolean(deletingUser)}
        onOpenChange={(open) => { if (!open) { setDeletingUser(null); setActionError(null); } }}
        title="Excluir usuário"
        description={
          deletingUser ? (
            <>
              Esta ação excluirá <strong>{deletingUser.name}</strong> ({deletingUser.email}) e removerá seu acesso ao workspace. Não poderá ser desfeita. Deseja continuar?
              {actionError && <span className="mt-2 block text-xs text-destructive">{actionError}</span>}
            </>
          ) : "Confirme a exclusão do usuário."
        }
        confirmLabel="Excluir usuário"
        isPending={deleteMutation.isPending}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
