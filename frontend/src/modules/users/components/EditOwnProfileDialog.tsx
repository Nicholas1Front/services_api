import { useState } from "react";
import type { FormEvent } from "react";
import { AlertCircle, Check, KeyRound, LoaderCircle } from "lucide-react";
import { ApiError } from "@/api/api.error";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useUpdateOwnUser } from "@/modules/users/hooks/use-users";
import type { UpdateOwnUserInput } from "@/modules/users/types/user.types";

interface EditOwnProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialName: string;
  initialEmail: string;
  onSuccess: () => void;
}

export function EditOwnProfileDialog({
  open,
  onOpenChange,
  initialName,
  initialEmail,
  onSuccess,
}: EditOwnProfileDialogProps) {
  const updateOwnUser = useUpdateOwnUser();
  const { logout } = useAuth();
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmation?: string;
  }>({});

  function handleOpenChange(nextOpen: boolean) {
    if (updateOwnUser.isPending && !nextOpen) {
      return;
    }

    if (nextOpen) {
      setName(initialName);
      setEmail(initialEmail);
      setPassword("");
      setConfirmation("");
      setFormError(null);
      setFieldErrors({});
    }

    onOpenChange(nextOpen);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!event.currentTarget.reportValidity()) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    const normalizedName = String(formData.get("name") ?? "").trim();
    const normalizedEmail = String(formData.get("email") ?? "").trim().toLowerCase();
    const newPassword = String(formData.get("new-password") ?? "");
    const passwordConfirmation = String(
      formData.get("new-password-confirmation") ?? "",
    );

    const nextFieldErrors: typeof fieldErrors = {};

    if (!normalizedName || normalizedName.length > 100) {
      nextFieldErrors.name = "Informe um nome válido com até 100 caracteres.";
    }

    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      nextFieldErrors.email = "Informe um endereço de email válido.";
    }

    if (newPassword) {
      if (newPassword.length < 8) {
        nextFieldErrors.password = "A senha deve ter pelo menos 8 caracteres.";
      } else if (new TextEncoder().encode(newPassword).length > 72) {
        nextFieldErrors.password = "A senha não pode exceder 72 bytes.";
      }

      if (newPassword !== passwordConfirmation) {
        nextFieldErrors.confirmation = "A confirmação da senha não corresponde.";
      }
    } else if (passwordConfirmation) {
      nextFieldErrors.password = "Informe a nova senha para confirmar a alteração.";
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setFormError(null);
      return;
    }

    setFieldErrors({});

    const payload: UpdateOwnUserInput = {};

    if (normalizedName !== initialName) {
      payload.name = normalizedName;
    }

    if (normalizedEmail !== initialEmail) {
      payload.email = normalizedEmail;
    }

    if (newPassword) {
      payload.password = newPassword;
    }

    if (Object.keys(payload).length === 0) {
      setFormError("Nenhuma alteração foi identificada.");
      return;
    }

    setFormError(null);

    try {
      await updateOwnUser.mutateAsync(payload);

      if (newPassword) {
        await logout();
      }

      onOpenChange(false);
      onSuccess();
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? error.message
          : "Não foi possível atualizar seu perfil. Tente novamente.",
      );
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[min(90svh,760px)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar perfil</DialogTitle>
          <DialogDescription>
            Atualize seus dados de acesso. Seu papel de usuário não pode ser
            alterado por esta tela. Ao alterar sua senha, você precisará entrar
            novamente.
          </DialogDescription>
        </DialogHeader>

        <form
          id="edit-profile-form"
          className="space-y-5"
          onSubmit={handleSubmit}
        >
          <div className="space-y-2">
            <label htmlFor="profile-name" className="text-sm font-medium">
              Nome completo
            </label>
            <input
              id="profile-name"
              name="name"
              autoComplete="name"
              required
              maxLength={100}
              value={name}
              disabled={updateOwnUser.isPending}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "profile-name-error" : undefined}
              onChange={(event) => {
                setName(event.target.value);
                setFormError(null);
                setFieldErrors((current) => ({ ...current, name: undefined }));
              }}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive"
            />
            {fieldErrors.name && (
              <p id="profile-name-error" className="text-xs text-destructive" role="alert">
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="profile-email" className="text-sm font-medium">
              Email
            </label>
            <input
              id="profile-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              disabled={updateOwnUser.isPending}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "profile-email-error" : undefined}
              onChange={(event) => {
                setEmail(event.target.value);
                setFormError(null);
                setFieldErrors((current) => ({ ...current, email: undefined }));
              }}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive"
            />
            {fieldErrors.email && (
              <p id="profile-email-error" className="text-xs text-destructive" role="alert">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div className="space-y-3 rounded-lg border border-border bg-muted/25 p-4">
            <div className="flex items-start gap-2.5">
              <KeyRound
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-medium">Alterar senha</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Deixe os campos em branco para manter sua senha atual.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="profile-password" className="text-sm font-medium">
                Nova senha
              </label>
              <input
                id="profile-password"
                name="new-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                value={password}
                disabled={updateOwnUser.isPending}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? "profile-password-error" : undefined}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setFormError(null);
                  setFieldErrors((current) => ({ ...current, password: undefined }));
                }}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive"
              />
              {fieldErrors.password && (
                <p id="profile-password-error" className="text-xs text-destructive" role="alert">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label
                htmlFor="profile-password-confirmation"
                className="text-sm font-medium"
              >
                Confirmar nova senha
              </label>
              <input
                id="profile-password-confirmation"
                name="new-password-confirmation"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                value={confirmation}
                disabled={updateOwnUser.isPending}
                aria-invalid={Boolean(fieldErrors.confirmation)}
                aria-describedby={fieldErrors.confirmation ? "profile-confirmation-error" : undefined}
                onChange={(event) => {
                  setConfirmation(event.target.value);
                  setFormError(null);
                  setFieldErrors((current) => ({ ...current, confirmation: undefined }));
                }}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive"
              />
              {fieldErrors.confirmation && (
                <p id="profile-confirmation-error" className="text-xs text-destructive" role="alert">
                  {fieldErrors.confirmation}
                </p>
              )}
            </div>
          </div>

          {formError && (
            <div
              className="flex items-start gap-2 rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2.5 text-sm text-destructive"
              role="alert"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <p>{formError}</p>
            </div>
          )}
        </form>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={updateOwnUser.isPending}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form="edit-profile-form"
            disabled={updateOwnUser.isPending}
          >
            {updateOwnUser.isPending ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Check className="size-4" aria-hidden="true" />
            )}
            {updateOwnUser.isPending ? "Salvando..." : "Salvar alterações"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
