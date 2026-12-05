export interface ApiSuccessResponse<T> {
  status: "success";
  data: T;
}

export interface ApiPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiPaginatedResponse<T> {
  status: "success";
  data: T[];
  pagination: ApiPagination;
}

export interface ApiErrorResponse {
  status: "error";
  message: string;
  code: string;
}
