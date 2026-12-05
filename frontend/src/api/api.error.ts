import axios from "axios";
import type { ApiErrorResponse } from "./api.types";

export class ApiError extends Error {
  readonly statusCode: number | null;
  readonly code: string;

  constructor(message: string, statusCode: number | null, code: string) {
    super(message);

    this.name = "ApiError";
    this.statusCode = statusCode;
    this.code = code;

    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function normalizeApiError(error: unknown): ApiError {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return new ApiError(
      error instanceof Error ? error.message : "An unexpected error occurred",
      null,
      "UNEXPECTED_ERROR",
    );
  }

  const response = error.response;
  const responseData = response?.data;

  if (
    responseData &&
    typeof responseData.message === "string" &&
    typeof responseData.code === "string"
  ) {
    return new ApiError(
      responseData.message,
      response?.status ?? null,
      responseData.code,
    );
  }

  if (!response) {
    const isTimeout =
      error.code === "ECONNABORTED" || error.code === "ETIMEDOUT";

    return new ApiError(
      isTimeout
        ? "The request timed out. Please try again."
        : "Unable to connect to the server. Check your connection and try again.",
      null,
      isTimeout ? "REQUEST_TIMEOUT" : "NETWORK_ERROR",
    );
  }

  return new ApiError(
    "The request could not be completed.",
    response.status,
    "HTTP_ERROR",
  );
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
