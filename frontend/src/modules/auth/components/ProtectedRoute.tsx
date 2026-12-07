import { Navigate, Outlet, useLocation } from "react-router-dom";
import type { UserRole } from "../types/auth.types";
import { useAuth } from "../hooks/useAuth";
import { AccessDeniedPage } from "@/pages/AccessDeniedPage";

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <main
        className="flex min-h-svh items-center justify-center text-sm text-muted-foreground"
        role="status"
        aria-live="polite"
      >
        Validando sessão...
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  if (allowedRoles && (!user || !allowedRoles.includes(user.role))) {
    return <AccessDeniedPage />;
  }

  return <Outlet />;
}
