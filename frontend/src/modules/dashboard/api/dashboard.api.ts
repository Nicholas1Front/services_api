import { api } from "@/api/axios";
import type { ApiSuccessResponse } from "@/api/api.types";
import type { DashboardData } from "../types/dashboard.types";

export async function getDashboard(): Promise<DashboardData> {
  const response = await api.get<ApiSuccessResponse<DashboardData>>("/dashboard");
  return response.data.data;
}
