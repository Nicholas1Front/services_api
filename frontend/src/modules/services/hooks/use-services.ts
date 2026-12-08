import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { dashboardKeys } from "@/modules/dashboard/hooks/use-dashboard";
import {
  addServiceVisibility,
  createService,
  deleteService,
  getServiceById,
  getServices,
  updateService,
  updateServiceVisibility,
} from "../api/services.api";
import type {
  CreateServiceInput,
  ServiceFilters,
  ServiceVisibilityInput,
  UpdateServiceInput,
} from "../types/service.types";

export const serviceKeys = {
  all: ["services"] as const,
  lists: () => [...serviceKeys.all, "list"] as const,
  list: (filters: ServiceFilters) => [...serviceKeys.lists(), filters] as const,
  details: () => [...serviceKeys.all, "detail"] as const,
  detail: (serviceId: string) => [...serviceKeys.details(), serviceId] as const,
};

async function invalidateServiceData(
  queryClient: ReturnType<typeof useQueryClient>,
) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: serviceKeys.all }),
    queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
  ]);
}

export function useServices(filters: ServiceFilters = {}) {
  return useQuery({
    queryKey: serviceKeys.list(filters),
    queryFn: () => getServices(filters),
  });
}

export function useService(serviceId: string) {
  return useQuery({
    queryKey: serviceKeys.detail(serviceId),
    queryFn: () => getServiceById(serviceId),
    enabled: Boolean(serviceId),
  });
}

export function useCreateService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateServiceInput) => createService(input),
    onSuccess: () => invalidateServiceData(queryClient),
  });
}

interface UpdateServiceVariables {
  serviceId: string;
  input: UpdateServiceInput;
}

export function useUpdateService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ serviceId, input }: UpdateServiceVariables) =>
      updateService(serviceId, input),
    onSuccess: (service) => {
      queryClient.setQueryData(serviceKeys.detail(service.id), service);
      return invalidateServiceData(queryClient);
    },
  });
}

export function useDeleteService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (serviceId: string) => deleteService(serviceId),
    onSuccess: ({ id }) => {
      queryClient.removeQueries({ queryKey: serviceKeys.detail(id) });
      return Promise.all([
        invalidateServiceData(queryClient),
        queryClient.invalidateQueries({ queryKey: ["tasks"] }),
      ]);
    },
  });
}

interface ServiceVisibilityVariables {
  serviceId: string;
  input: ServiceVisibilityInput;
}

export function useAddServiceVisibility() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ serviceId, input }: ServiceVisibilityVariables) =>
      addServiceVisibility(serviceId, input),
    onSuccess: (service) => {
      queryClient.setQueryData(serviceKeys.detail(service.id), service);
      return Promise.all([
        invalidateServiceData(queryClient),
        queryClient.invalidateQueries({ queryKey: ["tasks"] }),
      ]);
    },
  });
}

export function useUpdateServiceVisibility() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ serviceId, input }: ServiceVisibilityVariables) =>
      updateServiceVisibility(serviceId, input),
    onSuccess: (service) => {
      queryClient.setQueryData(serviceKeys.detail(service.id), service);
      return Promise.all([
        invalidateServiceData(queryClient),
        queryClient.invalidateQueries({ queryKey: ["tasks"] }),
      ]);
    },
  });
}
