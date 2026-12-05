import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Layers3, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/modules/auth/hooks/useAuth";

export function HomePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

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

  return (
    <main className="min-h-svh bg-background">
      <header className="flex h-16 items-center justify-between border-b border-border px-page">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Layers3 className="size-4" aria-hidden="true" />
          </div>
          <span className="text-sm font-semibold tracking-tight">Services API</span>
        </div>

        <Button variant="ghost" size="sm" onClick={handleLogout} disabled={isLoggingOut}>
          <LogOut className="size-4" aria-hidden="true" />
          Sair
        </Button>
      </header>

      <section className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 py-20 text-center">
        <div className="mb-5 flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 className="size-7" aria-hidden="true" />
        </div>

        <p className="text-sm font-medium text-success">Autenticação concluída</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Você entrou!</h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
          Bem-vindo{user?.name ? `, ${user.name}` : ""}. Sua sessão está ativa e
          você já pode acessar a aplicação.
        </p>

        {user && (
          <div className="mt-8 w-full max-w-sm rounded-lg border border-border bg-card p-4 text-left">
            <p className="text-sm font-medium">{user.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>
            <p className="mt-3 text-xs text-muted-foreground">Perfil: {user.role}</p>
          </div>
        )}

        <p className="mt-8 text-xs text-muted-foreground">
          As funcionalidades e consultas dos módulos serão adicionadas nas próximas etapas.
        </p>
      </section>
    </main>
  );
}
