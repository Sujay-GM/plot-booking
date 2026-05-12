/**
 * lib/api.ts
 * Centralised Axios client – all calls go to a single backend at port 5000.
 */

import axios, {
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import Cookies from "js-cookie";
import type { ApiResponse } from "@/types";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

function createApiClient(prefix: string) {
  const client = axios.create({
    baseURL: `${BACKEND_URL}${prefix}`,
    timeout: 15_000,
    headers: { "Content-Type": "application/json" },
    withCredentials: true,
  });

  client.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const token = Cookies.get("access_token");
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  client.interceptors.response.use(
    (response: AxiosResponse): AxiosResponse<ApiResponse> => {
      response.data = {
        success: true,
        data: response.data?.data ?? response.data,
        message: response.data?.message,
      } satisfies ApiResponse;
      return response;
    },
    (error: AxiosError) => {
      const status = error.response?.status;
      const serverData = error.response?.data as Record<string, unknown> | undefined;
      const errorMessage =
        (serverData?.message as string) ||
        (serverData?.error as string) ||
        error.message ||
        "An unexpected error occurred";

      if (status === 401 && typeof window !== "undefined") {
        Cookies.remove("access_token");
        Cookies.remove("refresh_token");
        window.location.href = "/login";
      }

      const normalised: ApiResponse = {
        success: false,
        data: null,
        error: errorMessage,
      };

      return Promise.reject({ ...error, normalised });
    }
  );

  return client;
}

export const authApi    = createApiClient("/auth");
export const plotsApi   = createApiClient("");
export const enquiryApi = createApiClient("");

export async function safeCall<T>(
  promise: Promise<AxiosResponse<ApiResponse<T>>>
): Promise<ApiResponse<T>> {
  try {
    const res = await promise;
    return res.data;
  } catch (err: unknown) {
    const e = err as { normalised?: ApiResponse<T> };
    return (
      e.normalised ?? {
        success: false,
        data: null as T,
        error: "Network error",
      }
    );
  }
}
