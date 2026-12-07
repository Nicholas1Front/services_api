import { Link } from "react-router-dom";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AccessDeniedPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-4 py-10">
      <section className="w-full max-w-md rounded-xl border border-border bg-card p-7 text-center sm:p-9">
        <div className="mx-auto flex size-12 items-center justify-center rounded-xl border border-destructive/20 bg-destructive/5 text-destructive">
          <LockKeyhole className="size-5" aria-hidden="true" />
        </div>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Permissão necessária
        </p>
        <h1 className="mt-2 text-xl font-semibold tracking-tight">
          Acesso não permitido
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Esta área é restrita a administradores. Se você precisa desse acesso,
          solicite a alteração do seu papel a um administrador do workspace.
        </p>
        <Button asChild className="mt-7 w-full">
          <Link to="/dashboard">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Voltar ao dashboard
          </Link>
        </Button>
      </section>
    </main>
  );
}
