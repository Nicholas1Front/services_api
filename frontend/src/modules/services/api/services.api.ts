import { api } from "@/api/axios";
import type {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from "@/api/api.types";
import type {
  CreateServiceInput,
  DeleteServiceResult,
  Service,
  ServiceFilters,
  ServiceVisibilityInput,
  ServicesList,
  UpdateServiceInput,
} from "../types/service.types";

export async function getServices(
  filters: ServiceFilters = {},
): Promise<ServicesList> {
  const response = await api.get<ApiPaginatedResponse<Service>>(
    "/services/find-services-by-filters",
    { params: filters },
  );

  return {
    services: response.data.data,
    pagination: response.data.pagination,
  };
}

export async function getServiceById(serviceId: string): Promise<Service> {
  const response = await api.get<ApiSuccessResponse<Service>>(
    `/services/${serviceId}`,
  );

  return response.data.data;
}

export async function createService(
  input: CreateServiceInput,
): Promise<Service> {
  const response = await api.post<ApiSuccessResponse<Service>>(
    "/services",
    input,
  );

  return response.data.data;
}

export async function updateService(
  serviceId: string,
  input: UpdateServiceInput,
): Promise<Service> {
  const response = await api.patch<ApiSuccessResponse<Service>>(
    `/services/${serviceId}`,
    input,
  );

  return response.data.data;
}

export async function deleteService(
  serviceId: string,
): Promise<DeleteServiceResult> {
  const response = await api.delete<ApiSuccessResponse<DeleteServiceResult>>(
    `/services/${serviceId}`,
  );

  return response.data.data;
}

export async function addServiceVisibility(
  serviceId: string,
  input: ServiceVisibilityInput,
): Promise<Service> {
  const response = await api.post<ApiSuccessResponse<Service>>(
    `/services/${serviceId}/visibility`,
    input,
  );

  return response.data.data;
}

export async function updateServiceVisibility(
  serviceId: string,
  input: ServiceVisibilityInput,
): Promise<Service> {
  const response = await api.put<ApiSuccessResponse<Service>>(
    `/services/${serviceId}/visibility`,
    input,
  );

  return response.data.data;
}
