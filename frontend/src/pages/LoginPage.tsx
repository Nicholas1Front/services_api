import { useState } from "react";
import type { FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, Layers3, LoaderCircle } from "lucide-react";
import { ApiError } from "@/api/api.error";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/modules/auth/hooks/useAuth";

interface LoginLocationState {
  from?: {
    pathname?: string;
  };
}

export function LoginPage() {
  const { login, isAuthenticated, isLoading, isLoggingIn } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const from = (location.state as LoginLocationState | null)?.from?.pathname;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    try {
      await login({ email: email.trim(), password });
      navigate(from ?? "/dashboard", { replace: true });
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Não foi possível entrar. Tente novamente.",
      );
    }
  }

  if (isLoading) {
    return (
      <main
        className="flex min-h-svh items-center justify-center bg-background px-4 text-sm text-muted-foreground"
        role="status"
        aria-live="polite"
      >
        <LoaderCircle className="mr-2 size-4 animate-spin text-primary" aria-hidden="true" />
        Verificando sua sessão...
      </main>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-4 py-12 sm:px-6">
      <section className="w-full max-w-md">
        <header className="mb-8">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-primary">
              <Layers3 className="size-5" aria-hidden="true" />
            </div>
            <div className="space-y-0.5">
              <p className="text-sm font-semibold tracking-tight">Services API</p>
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                Workspace access
              </p>
            </div>
          </div>

          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-primary">
            Acesso ao sistema
          </p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">
            Acesse seu espaço de trabalho
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Entre com suas credenciais para continuar.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-7"
        >
          <div className="space-y-2">
            <label
              htmlFor="email"
              className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="seu@email.com"
              className="h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 hover:border-ring/60 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="password"
              className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground"
            >
              Senha
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={isPasswordVisible ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Sua senha"
                className="h-11 w-full rounded-lg border border-input bg-background px-3.5 pr-12 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 hover:border-ring/60 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
              />
              <button
                type="button"
                onClick={() => setIsPasswordVisible((visible) => !visible)}
                aria-label={isPasswordVisible ? "Ocultar senha" : "Mostrar senha"}
                aria-pressed={isPasswordVisible}
                className="absolute inset-y-1 right-1 flex w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {isPasswordVisible ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {errorMessage && (
            <p
              className="rounded-lg border border-destructive/30 bg-destructive/5 px-3.5 py-3 text-sm leading-5 text-destructive"
              role="alert"
            >
              {errorMessage}
            </p>
          )}

          <Button type="submit" className="h-11 w-full justify-between px-4" disabled={isLoggingIn}>
            {isLoggingIn ? (
              <>
                <span className="flex items-center gap-2">
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                  Entrando...
                </span>
                <span className="sr-only">Aguarde</span>
              </>
            ) : (
              <>
                Entrar
                <ArrowRight className="size-4" aria-hidden="true" />
              </>
            )}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs leading-5 text-muted-foreground">
          Acesso restrito a usuários autorizados.
        </p>
      </section>
    </main>
  );
}
