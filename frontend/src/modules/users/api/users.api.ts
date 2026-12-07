import { api } from "@/api/axios";
import type {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from "@/api/api.types";
import type {
  CreateUserInput,
  DeleteUserResult,
  UpdateOwnUserInput,
  UpdateUserInput,
  User,
  UserFilters,
  UsersList,
} from "../types/user.types";

export async function getUsers(filters: UserFilters = {}): Promise<UsersList> {
  const response = await api.get<ApiPaginatedResponse<User>>(
    "/users/find-users-by-filters",
    { params: filters },
  );

  return {
    users: response.data.data,
    pagination: response.data.pagination,
  };
}

export async function getUserById(userId: string): Promise<User> {
  const response = await api.get<ApiSuccessResponse<User>>(
    `/users/${userId}`,
  );

  return response.data.data;
}

export async function createUser(input: CreateUserInput): Promise<User> {
  const response = await api.post<ApiSuccessResponse<User>>("/users", input);

  return response.data.data;
}

export async function updateUser(
  userId: string,
  input: UpdateUserInput,
): Promise<User> {
  const response = await api.patch<ApiSuccessResponse<User>>(
    `/users/${userId}`,
    input,
  );

  return response.data.data;
}

export async function updateOwnUser(
  input: UpdateOwnUserInput,
): Promise<User> {
  const response = await api.patch<ApiSuccessResponse<User>>("/users/me", input);

  return response.data.data;
}

export async function deleteUser(userId: string): Promise<DeleteUserResult> {
  const response = await api.delete<ApiSuccessResponse<DeleteUserResult>>(
    `/users/${userId}`,
  );

  return response.data.data;
}
