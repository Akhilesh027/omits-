export interface ApiResponseEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export function sendResponse<T>(
  message: string,
  data: T,
  meta?: ApiResponseEnvelope<T>["meta"]
): ApiResponseEnvelope<T> {
  return {
    success: true,
    message,
    data,
    meta,
  };
}
