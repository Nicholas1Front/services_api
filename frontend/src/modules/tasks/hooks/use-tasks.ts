import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { dashboardKeys } from "@/modules/dashboard/hooks/use-dashboard";
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
  updateTaskDeliveryDate,
} from "../api/tasks.api";
import type {
  CreateTaskInput,
  TaskFilters,
  UpdateTaskDeliveryDateInput,
  UpdateTaskInput,
} from "../types/task.types";

export const taskKeys = {
  all: ["tasks"] as const,
  lists: () => [...taskKeys.all, "list"] as const,
  list: (filters: TaskFilters) => [...taskKeys.lists(), filters] as const,
  details: () => [...taskKeys.all, "detail"] as const,
  detail: (taskId: string) => [...taskKeys.details(), taskId] as const,
};

async function invalidateTaskData(
  queryClient: ReturnType<typeof useQueryClient>,
) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: taskKeys.all }),
    queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
  ]);
}

export function useTasks(filters: TaskFilters = {}, enabled = true) {
  return useQuery({
    queryKey: taskKeys.list(filters),
    queryFn: () => getTasks(filters),
    enabled,
  });
}

export function useTask(taskId: string) {
  return useQuery({
    queryKey: taskKeys.detail(taskId),
    queryFn: () => getTaskById(taskId),
    enabled: Boolean(taskId),
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateTaskInput) => createTask(input),
    onSuccess: () => invalidateTaskData(queryClient),
  });
}

interface UpdateTaskVariables {
  taskId: string;
  input: UpdateTaskInput;
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, input }: UpdateTaskVariables) =>
      updateTask(taskId, input),
    onSuccess: (task) => {
      queryClient.setQueryData(taskKeys.detail(task.id), task);
      return invalidateTaskData(queryClient);
    },
  });
}

interface UpdateTaskDeliveryDateVariables {
  taskId: string;
  input: UpdateTaskDeliveryDateInput;
}

export function useUpdateTaskDeliveryDate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, input }: UpdateTaskDeliveryDateVariables) =>
      updateTaskDeliveryDate(taskId, input),
    onSuccess: (task) => {
      queryClient.setQueryData(taskKeys.detail(task.id), task);
      return invalidateTaskData(queryClient);
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (taskId: string) => deleteTask(taskId),
    onSuccess: ({ id }) => {
      queryClient.removeQueries({ queryKey: taskKeys.detail(id) });
      return invalidateTaskData(queryClient);
    },
  });
}
