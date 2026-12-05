import {
  createContext,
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
import type {
  AuthUser,
  LoginCredentials,
} from "../types/auth.types";

const authKeys = {
  currentUser: ["auth", "current-user"] as const,
};

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isLoggingIn: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
);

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

  useEffect(() => {
    const error = currentUserQuery.error;

    if (error instanceof ApiError && error.statusCode === 401) {
      clearAccessToken();
      setToken(null);
      queryClient.clear();
    }
  }, [currentUserQuery.error, queryClient]);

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
    } finally {
      clearAccessToken();
      setToken(null);
      queryClient.clear();
    }
  }, [queryClient, token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: currentUserQuery.data ?? null,
      isAuthenticated: Boolean(token),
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
