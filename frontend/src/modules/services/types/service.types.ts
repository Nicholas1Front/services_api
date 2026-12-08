import type { ApiPagination } from "@/api/api.types";
import type { UserRole } from "@/modules/auth/types/auth.types";
import type { UserSummary } from "@/modules/users/types/user.types";

export type ServiceStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export interface ServiceVisibility {
  role: UserRole;
}

export interface Service {
  id: string;
  title: string;
  description: string | null;
  status: ServiceStatus;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  owner: UserSummary;
  visibility: ServiceVisibility[];
}

export interface ServiceFilters {
  title?: string;
  status?: ServiceStatus;
  ownerId?: string;
  page?: number;
  limit?: number;
}

export interface ServicesList {
  services: Service[];
  pagination: ApiPagination;
}

export interface CreateServiceInput {
  title: string;
  description?: string;
  status?: ServiceStatus;
}

export interface UpdateServiceInput {
  title?: string;
  description?: string | null;
  status?: ServiceStatus;
}

export interface ServiceVisibilityInput {
  roles: UserRole[];
}

export interface DeleteServiceResult {
  id: string;
}
