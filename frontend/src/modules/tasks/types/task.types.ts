import type { ApiPagination } from "@/api/api.types";
import type { UserRole } from "@/modules/auth/types/auth.types";
import type { UserSummary } from "@/modules/users/types/user.types";
import type { ServiceStatus, ServiceVisibility } from "@/modules/services/types/service.types";

export type TaskStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "BLOCKED"
  | "COMPLETED"
  | "CANCELLED";

export interface TaskVisibility {
  role: UserRole;
}

export interface TaskServiceReference {
  id: string;
  title: string;
  ownerId: string;
  visibility: ServiceVisibility[];
}

export interface Task {
  id: string;
  serviceId: string;
  title: string;
  description: string;
  status: TaskStatus;
  creatorId: string;
  assignedToId: string | null;
  deliveryDate: string | null;
  observations: string | null;
  createdAt: string;
  updatedAt: string;
  service: TaskServiceReference & { status?: ServiceStatus };
  creator: UserSummary;
  assignedTo: UserSummary | null;
  visibility: TaskVisibility[];
}

export interface TaskFilters {
  title?: string;
  status?: TaskStatus;
  serviceId?: string;
  assignedToId?: string;
  page?: number;
  limit?: number;
}

export interface TasksList {
  tasks: Task[];
  pagination: ApiPagination;
}

export interface CreateTaskInput {
  serviceId: string;
  title: string;
  description: string;
  status?: TaskStatus;
  assignedToId?: string | null;
  deliveryDate?: string | null;
  observations?: string | null;
  roles: UserRole[];
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
  assignedToId?: string | null;
  observations?: string | null;
}

export interface UpdateTaskDeliveryDateInput {
  deliveryDate: string | null;
}

export interface DeleteTaskResult {
  id: string;
}
