import { api } from "@/api/axios";
import type {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from "@/api/api.types";
import type {
  CreateTaskInput,
  DeleteTaskResult,
  Task,
  TaskFilters,
  TasksList,
  UpdateTaskDeliveryDateInput,
  UpdateTaskInput,
} from "../types/task.types";

export async function getTasks(filters: TaskFilters = {}): Promise<TasksList> {
  const response = await api.get<ApiPaginatedResponse<Task>>(
    "/tasks/find-tasks-by-filters",
    { params: filters },
  );

  return {
    tasks: response.data.data,
    pagination: response.data.pagination,
  };
}

export async function getTaskById(taskId: string): Promise<Task> {
  const response = await api.get<ApiSuccessResponse<Task>>(
    `/tasks/${taskId}`,
  );

  return response.data.data;
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  const response = await api.post<ApiSuccessResponse<Task>>("/tasks", input);

  return response.data.data;
}

export async function updateTask(
  taskId: string,
  input: UpdateTaskInput,
): Promise<Task> {
  const response = await api.patch<ApiSuccessResponse<Task>>(
    `/tasks/${taskId}`,
    input,
  );

  return response.data.data;
}

export async function updateTaskDeliveryDate(
  taskId: string,
  input: UpdateTaskDeliveryDateInput,
): Promise<Task> {
  const response = await api.patch<ApiSuccessResponse<Task>>(
    `/tasks/${taskId}/delivery-date`,
    input,
  );

  return response.data.data;
}

export async function deleteTask(taskId: string): Promise<DeleteTaskResult> {
  const response = await api.delete<ApiSuccessResponse<DeleteTaskResult>>(
    `/tasks/${taskId}`,
  );

  return response.data.data;
}
