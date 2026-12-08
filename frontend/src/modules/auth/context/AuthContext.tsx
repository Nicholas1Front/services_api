import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/api/api.error";
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from "@/api/auth-token";
import {
  getCurrentUser,
  loginRequest,
  logoutRequest,
} from "../api/auth.api";
import { AuthContext } from "./auth-context";
import type { AuthContextValue } from "./auth-context";
import type { LoginCredentials } from "../types/auth.types";

const authKeys = {
  currentUser: ["auth", "current-user"] as const,
};

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string | null>(() => getAccessToken());

  const currentUserQuery = useQuery({
    queryKey: authKeys.currentUser,
    queryFn: getCurrentUser,
    enabled: Boolean(token),
    retry: false,
    staleTime: 30_000,
  });

  const isUnauthorized =
    currentUserQuery.error instanceof ApiError &&
    currentUserQuery.error.statusCode === 401;

  useEffect(() => {
    if (!isUnauthorized) {
      return;
    }

    clearAccessToken();
    setToken(null);
    queryClient.clear();
  }, [isUnauthorized, queryClient]);

  useEffect(() => {
    const handleSessionExpired = () => {
      clearAccessToken();
      setToken(null);
      queryClient.clear();
    };

    window.addEventListener("auth:session-expired", handleSessionExpired);

    return () => {
      window.removeEventListener("auth:session-expired", handleSessionExpired);
    };
  }, [queryClient]);

  const {
    mutateAsync: loginAsync,
    isPending: isLoggingIn,
  } = useMutation({
    mutationFn: loginRequest,
    onSuccess: (session) => {
      setAccessToken(session.token);
      setToken(session.token);
      queryClient.setQueryData(authKeys.currentUser, session.user);
    },
  });

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      queryClient.clear();
      await loginAsync(credentials);
    },
    [loginAsync, queryClient],
  );

  const logout = useCallback(async () => {
    try {
      if (token) {
        await logoutRequest();
      }
    } catch {
      // Local logout must still work when the server has already invalidated the token.
    } finally {
      clearAccessToken();
      setToken(null);
      queryClient.clear();
    }
  }, [queryClient, token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: currentUserQuery.data ?? null,
      isAuthenticated: Boolean(token) && Boolean(currentUserQuery.data),
      isLoading: Boolean(token) && currentUserQuery.isPending,
      isLoggingIn,
      login,
      logout,
    }),
    [
      currentUserQuery.data,
      currentUserQuery.isPending,
      isLoggingIn,
      token,
      login,
      logout,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
