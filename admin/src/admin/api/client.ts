import axios from "axios";

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  fieldErrors?: Record<string, string>;
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1",
  withCredentials: true,
  timeout: 15000,
});

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const apiError: ApiError = {
      message: error.response?.data?.message || error.message || "An unexpected error occurred",
      code: error.response?.data?.code || "UNEXPECTED_ERROR",
      status: error.response?.status,
    };
    return Promise.reject(apiError);
  }
);
