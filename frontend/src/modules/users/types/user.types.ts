import type { ApiPagination } from "@/api/api.types";
import type { UserRole } from "@/modules/auth/types/auth.types";

export interface UserSummary {\n  id: string;\n  name: string;\n  role: UserRole;\n}\n\nexport interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface UserFilters {
  name?: string;
  email?: string;
  role?: UserRole;
  page?: number;
  limit?: number;
}

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
  password?: string;
  role?: UserRole;
}

export interface UpdateOwnUserInput {
  name?: string;
  email?: string;
  password?: string;
}

export interface UsersList {
  users: User[];
  pagination: ApiPagination;
}

export interface DeleteUserResult {
  id: string;
}
