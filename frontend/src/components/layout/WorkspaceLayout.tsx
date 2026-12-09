import { useState } from "react";
import type { ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Activity, FileText, LayoutDashboard, Layers3, LogOut, Menu, Users, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/modules/auth/hooks/useAuth";

interface WorkspaceLayoutProps {
  title: string;
  eyebrow?: string;
  children: ReactNode;
}

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/services", label: "Services", icon: Layers3 },
  { to: "/tasks", label: "Tasks", icon: Activity },
  { to: "/notes", label: "Notes", icon: FileText },
];

export function WorkspaceLayout({ title, eyebrow = "Workspace", children }: WorkspaceLayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try { await logout(); } catch { /* Local logout is handled by AuthProvider. */ }
    finally { navigate("/login", { replace: true }); }
  }

  return (
    <div className="min-h-svh bg-background">
      {isSidebarOpen && <button type="button" className="fixed inset-0 z-30 animate-in fade-in-0 duration-150 bg-background/70 backdrop-blur-[2px] md:hidden" onClick={() => setIsSidebarOpen(false)} aria-label="Fechar menu de navegação" />}
      <aside className={`${isSidebarOpen ? "flex animate-in slide-in-from-left duration-200" : "hidden"} fixed inset-y-0 left-0 z-40 w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex md:animate-none`}>
        <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground"><Layers3 className="size-[18px]" aria-hidden="true" /></div>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold tracking-tight">Services API</p><p className="text-[10px] font-medium uppercase tracking-[0.14em] text-sidebar-foreground/55">Workspace</p></div>
          <Button type="button" variant="ghost" size="icon" className="text-sidebar-foreground hover:bg-sidebar-accent md:hidden" onClick={() => setIsSidebarOpen(false)} aria-label="Fechar menu"><X className="size-4" /></Button>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-6" aria-label="Navegação principal">
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-sidebar-foreground/45">Workspace</p>
          {navItems.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} onClick={() => setIsSidebarOpen(false)} className={({ isActive }) => `flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring ${isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"}`}><Icon className="size-4" aria-hidden="true" />{label}</NavLink>)}
          {user?.role === "ADMIN" && <NavLink to="/users" onClick={() => setIsSidebarOpen(false)} className={({ isActive }) => `mt-1 flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring ${isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"}`}><Users className="size-4" />Usuários</NavLink>}
        </nav>
        <div className="border-t border-sidebar-border p-4">
          <NavLink to="/profile" onClick={() => setIsSidebarOpen(false)} className="flex items-center gap-3 rounded-lg px-2 py-2 outline-none transition-colors hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-xs font-semibold text-sidebar-accent-foreground">{user?.name?.charAt(0).toUpperCase() ?? "U"}</div>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{user?.name ?? "Usuário"}</p><p className="truncate text-xs text-sidebar-foreground/55">{user?.role ?? "Conta autenticada"}</p></div>
            <span className="text-xs text-sidebar-foreground/50">Perfil</span>
          </NavLink>
        </div>
      </aside>
      <div className="min-h-svh md:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Button type="button" variant="ghost" size="icon" className="shrink-0 md:hidden" onClick={() => setIsSidebarOpen(true)} aria-label="Abrir menu de navegação" aria-expanded={isSidebarOpen}><Menu className="size-5" /></Button>
            <div className="min-w-0"><p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">{eyebrow}</p><p className="truncate text-sm font-semibold">{title}</p></div>
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={() => void handleLogout()} disabled={isLoggingOut} className="shrink-0"><LogOut className="size-4" /><span className="hidden sm:inline">{isLoggingOut ? "Saindo..." : "Sair"}</span></Button>
        </header>
        <main className="mx-auto w-full max-w-screen-2xl space-y-7 px-4 py-7 sm:px-6 sm:py-8 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
