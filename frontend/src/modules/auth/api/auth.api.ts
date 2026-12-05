import { api } from "@/api/axios";
import type { ApiSuccessResponse } from "@/api/api.types";
import type {
  AuthSession,
  AuthUser,
  LoginCredentials,
} from "../types/auth.types";

export async function loginRequest(
  credentials: LoginCredentials,
): Promise<AuthSession> {
  const response = await api.post<ApiSuccessResponse<AuthSession>>(
    "/auth/login",
    credentials,
  );

  return response.data.data;
}

export async function getCurrentUser(): Promise<AuthUser> {
  const response = await api.get<ApiSuccessResponse<AuthUser>>("/users/me");

  return response.data.data;
}

export async function logoutRequest(): Promise<void> {
  await api.post("/auth/logout");
}
