export type ServiceStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
export type TaskStatus = "PENDING" | "IN_PROGRESS" | "BLOCKED" | "COMPLETED" | "CANCELLED";

interface DashboardUser {
  id: string;
  name: string;
  role: string;
}

export interface DashboardService {
  id: string;
  title: string;
  description: string | null;
  status: ServiceStatus;
  createdAt: string;
  updatedAt: string;
  owner: DashboardUser;
}

export interface DashboardTask {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  deliveryDate: string | null;
  createdAt: string;
  updatedAt: string;
  creator: DashboardUser;
  assignedTo: DashboardUser | null;
  service: {
    id: string;
    title: string;
    status: ServiceStatus;
  };
}

export interface DashboardNote {
  id: string;
  title: string;
  content: string;
  entityId: string;
  entityTable: "users" | "tasks" | "services";
  createdAt: string;
  updatedAt: string;
  user: DashboardUser;
}

export interface DashboardData {
  services: {
    pending: DashboardService[];
    inProgress: DashboardService[];
    completed: DashboardService[];
    cancelled: DashboardService[];
  };
  tasks: {
    pending: DashboardTask[];
    inProgress: DashboardTask[];
    blocked: DashboardTask[];
    completed: DashboardTask[];
    cancelled: DashboardTask[];
  };
  notes: DashboardNote[];
}
