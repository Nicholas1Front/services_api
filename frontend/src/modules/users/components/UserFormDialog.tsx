import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { FormEvent } from "react";
import { AlertCircle, Check, LoaderCircle } from "lucide-react";
import { ApiError } from "@/api/api.error";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import {
  useCreateUser,
  useUpdateUser,
} from "@/modules/users/hooks/use-users";
import type {
  CreateUserInput,
  UpdateUserInput,
  User,
} from "@/modules/users/types/user.types";
import type { UserRole } from "@/modules/auth/types/auth.types";

const roleOptions: { value: UserRole; label: string }[] = [
  { value: "ADMIN", label: "Administrador" },
  { value: "DEVELOPER", label: "Desenvolvedor" },
  { value: "DESIGNER", label: "Designer" },
  { value: "MARKETING", label: "Marketing" },
  { value: "QA", label: "Qualidade (QA)" },
  { value: "FINANCE", label: "Financeiro" },
  { value: "SALES", label: "Comercial" },
];

const roleLabels = Object.fromEntries(
  roleOptions.map((role) => [role.value, role.label]),
) as Record<UserRole, string>;

interface UserFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: User | null;
  onSuccess: (message: string) => void;
}

type FieldErrors = {
  name?: string;
  email?: string;
  password?: string;
  confirmation?: string;
  role?: string;
};

export function UserFormDialog({
  open,
  onOpenChange,
  user = null,
  onSuccess,
}: UserFormDialogProps) {
  const { user: currentUser, logout } = useAuth();
  const queryClient = useQueryClient();
  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  const isEditing = Boolean(user);
  const isCurrentUser = user?.id === currentUser?.id;
  const isPending = createMutation.isPending || updateMutation.isPending;

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [role, setRole] = useState<UserRole | "">(user?.role ?? "");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  function handleOpenChange(nextOpen: boolean) {
    if (isPending && !nextOpen) return;
    onOpenChange(nextOpen);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!event.currentTarget.reportValidity()) return;

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const nextErrors: FieldErrors = {};

    if (!normalizedName || normalizedName.length > 100) {
      nextErrors.name = "Informe um nome válido com até 100 caracteres.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      nextErrors.email = "Informe um endereço de email válido.";
    }

    if (!isEditing && !password) {
      nextErrors.password = "Informe uma senha para o novo usuário.";
    } else if (password) {
      if (password.length < 8) {
        nextErrors.password = "A senha deve ter pelo menos 8 caracteres.";
      } else if (new TextEncoder().encode(password).length > 72) {
        nextErrors.password = "A senha não pode exceder 72 bytes.";
      }

      if (password !== confirmation) {
        nextErrors.confirmation = "A confirmação da senha não corresponde.";
      }
    } else if (confirmation) {
      nextErrors.password = "Informe a senha para confirmar a alteração.";
    }

    if (!isCurrentUser && !role) {
      nextErrors.role = "Selecione um papel para o usuário.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setFormError(null);
      return;
    }

    setFieldErrors({});
    setFormError(null);

    try {
      if (user) {
        const payload: UpdateUserInput = {};

        if (normalizedName !== user.name) payload.name = normalizedName;
        if (normalizedEmail !== user.email) payload.email = normalizedEmail;
        if (password) payload.password = password;
        if (!isCurrentUser && role && role !== user.role) payload.role = role;

        if (Object.keys(payload).length === 0) {
          setFormError("Nenhuma alteração foi identificada.");
          return;
        }

        const updatedUser = await updateMutation.mutateAsync({
          userId: user.id,
          input: payload,
        });

        if (isCurrentUser) {
          queryClient.setQueryData(["auth", "current-user"], updatedUser);

          if (password) {
            onOpenChange(false);
            await logout();
            return;
          }
        }

        onSuccess("Usuário atualizado com sucesso.");
      } else {
        const payload: CreateUserInput = {
          name: normalizedName,
          email: normalizedEmail,
          password,
          role: role as UserRole,
        };

        await createMutation.mutateAsync(payload);
        onSuccess("Usuário criado com sucesso.");
      }

      onOpenChange(false);
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? error.message
          : "Não foi possível salvar o usuário. Tente novamente.",
      );
    }
  }

  function clearFieldError(field: keyof FieldErrors) {
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    setFormError(null);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[min(90svh,800px)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar usuário" : "Novo usuário"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Atualize os dados e as permissões desta conta."
              : "Cadastre uma nova conta para acessar o workspace."}
          </DialogDescription>
        </DialogHeader>

        <form id="user-form" className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label htmlFor="user-name" className="text-sm font-medium">Nome completo</label>
            <input
              id="user-name"
              name="name"
              autoComplete="name"
              required
              maxLength={100}
              value={name}
              disabled={isPending}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "user-name-error" : undefined}
              onChange={(event) => { setName(event.target.value); clearFieldError("name"); }}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive"
            />
            {fieldErrors.name && <p id="user-name-error" className="text-xs text-destructive" role="alert">{fieldErrors.name}</p>}
          </div>

          <div className="space-y-2">
            <label htmlFor="user-email" className="text-sm font-medium">Email</label>
            <input
              id="user-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              disabled={isPending}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "user-email-error" : undefined}
              onChange={(event) => { setEmail(event.target.value); clearFieldError("email"); }}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive"
            />
            {fieldErrors.email && <p id="user-email-error" className="text-xs text-destructive" role="alert">{fieldErrors.email}</p>}
          </div>

          <div className="space-y-2">
            <label htmlFor="user-role" className="text-sm font-medium">Papel de acesso</label>
            {isCurrentUser ? (
              <div className="flex h-10 items-center rounded-lg border border-border bg-muted/40 px-3 text-sm text-muted-foreground">
                {roleLabels[user!.role]} · seu próprio papel não pode ser alterado
              </div>
            ) : (
              <select
                id="user-role"
                name="role"
                value={role}
                disabled={isPending}
                aria-invalid={Boolean(fieldErrors.role)}
                aria-describedby={fieldErrors.role ? "user-role-error" : undefined}
                onChange={(event) => { setRole(event.target.value as UserRole | ""); clearFieldError("role"); }}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive"
              >
                <option value="" disabled>Selecione um papel</option>
                {roleOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            )}
            {fieldErrors.role && <p id="user-role-error" className="text-xs text-destructive" role="alert">{fieldErrors.role}</p>}
          </div>

          <div className="space-y-3 rounded-lg border border-border bg-muted/20 p-4">
            <div>
              <p className="text-sm font-medium">{isEditing ? "Alterar senha" : "Senha de acesso"}</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {isEditing ? "Deixe em branco para manter a senha atual." : "Use pelo menos 8 caracteres."}
              </p>
            </div>
            <div className="space-y-2">
              <label htmlFor="user-password" className="text-sm font-medium">{isEditing ? "Nova senha" : "Senha"}</label>
              <input
                id="user-password"
                name="password"
                type="password"
                autoComplete="new-password"
                required={!isEditing}
                minLength={8}
                maxLength={72}
                value={password}
                disabled={isPending}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? "user-password-error" : undefined}
                onChange={(event) => { setPassword(event.target.value); clearFieldError("password"); }}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive"
              />
              {fieldErrors.password && <p id="user-password-error" className="text-xs text-destructive" role="alert">{fieldErrors.password}</p>}
            </div>
            <div className="space-y-2">
              <label htmlFor="user-password-confirmation" className="text-sm font-medium">Confirmar senha</label>
              <input
                id="user-password-confirmation"
                name="password-confirmation"
                type="password"
                autoComplete="new-password"
                required={!isEditing}
                minLength={8}
                maxLength={72}
                value={confirmation}
                disabled={isPending}
                aria-invalid={Boolean(fieldErrors.confirmation)}
                aria-describedby={fieldErrors.confirmation ? "user-confirmation-error" : undefined}
                onChange={(event) => { setConfirmation(event.target.value); clearFieldError("confirmation"); }}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive"
              />
              {fieldErrors.confirmation && <p id="user-confirmation-error" className="text-xs text-destructive" role="alert">{fieldErrors.confirmation}</p>}
            </div>
          </div>

          {formError && (
            <div className="flex items-start gap-2 rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2.5 text-sm text-destructive" role="alert">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <p>{formError}</p>
            </div>
          )}
        </form>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={isPending}>Cancelar</Button>
          <Button type="submit" form="user-form" disabled={isPending}>
            {isPending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />}
            {isPending ? "Salvando..." : isEditing ? "Salvar alterações" : "Criar usuário"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
