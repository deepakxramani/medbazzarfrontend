import axios, { AxiosError } from "axios";
import type { ApiResponse } from "@/types";
import { serverURL } from "@/lib/utils";
import { STORAGE_KEYS } from "@/lib/constants";

const apiClient = axios.create({
  baseURL: serverURL || undefined,
  timeout: 15000,
  headers: {
    Accept: "application/json",
  },
});

const ADMIN_PREFIXES = [
  "category/",
  "subcategory/",
  "brands/",
  "products/",
  "productdetails/",
  "banner/",
  "concern/",
  "admin/",
];

const PUBLIC_PATHS = [
  "admin/check_admin_login",
  "auth/send-otp",
  "auth/verify-otp",
  "health",
];

// Strictly scope JWT tokens by route (principle of least privilege — never leak one role's token to another)
apiClient.interceptors.request.use((config) => {
  try {
    const cleanUrl = (config.url || "").replace(/^\/+/, "").split("?")[0];

    // Never send any Authorization header to public/login endpoints
    if (
      PUBLIC_PATHS.includes(cleanUrl) ||
      cleanUrl.startsWith("userinterface/")
    ) {
      delete config.headers.Authorization;
      return config;
    }

    if (ADMIN_PREFIXES.some((prefix) => cleanUrl.startsWith(prefix))) {
      const adminToken = localStorage.getItem(STORAGE_KEYS.ADMIN_TOKEN);
      if (adminToken) config.headers.Authorization = `Bearer ${adminToken}`;
      else delete config.headers.Authorization;
      return config;
    }

    if (
      cleanUrl.startsWith("users/") ||
      cleanUrl === "cart" ||
      cleanUrl.startsWith("cart/") ||
      cleanUrl === "wishlist" ||
      cleanUrl.startsWith("wishlist/")
    ) {
      const userToken = localStorage.getItem(STORAGE_KEYS.TOKEN);
      if (userToken) config.headers.Authorization = `Bearer ${userToken}`;
      else delete config.headers.Authorization;
      return config;
    }
  } catch {
    // Ignore storage errors
  }
  return config;
});

// Deduplicate identical in-flight GET requests (prevents duplicate calls from
// shared components like CategoryNav + Home and React StrictMode double-mounts).
const inFlightGets = new Map<string, Promise<ApiResponse<unknown>>>();

function extractErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const axiosErr = err as AxiosError<{
      message?: string;
      meassage?: string;
      error?: string;
    }>;
    if (axiosErr.code === "ECONNABORTED") {
      return "Request timed out. Please try again.";
    }
    if (axiosErr.code === "ERR_CANCELED") {
      return "Request cancelled.";
    }
    if (!axiosErr.response) {
      return "Unable to reach the server. Please check your connection.";
    }
    const serverMsg =
      axiosErr.response.data?.message ||
      axiosErr.response.data?.meassage ||
      axiosErr.response.data?.error;
    if (serverMsg && typeof serverMsg === "string") return serverMsg;
    if (axiosErr.response.status >= 500) {
      return "Server error occurred. Please try again shortly.";
    }
    return `Request failed (${axiosErr.response.status}).`;
  }
  if (err instanceof Error) return err.message;
  return "An unexpected error occurred.";
}

function normalizeResponse<T>(raw: unknown): ApiResponse<T> {
  if (Array.isArray(raw)) {
    return {
      ok: true,
      status: true,
      data: raw as unknown as T,
      message: "",
    };
  }
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    // Backend occasionally misspells "message" as "meassage"
    const msg =
      typeof obj.message === "string"
        ? obj.message
        : typeof obj.meassage === "string"
          ? obj.meassage
          : "";
    const hasData = obj.data !== undefined && obj.data !== null;
    const status =
      typeof obj.status === "boolean"
        ? obj.status
        : obj.status === "true"
          ? true
          : hasData;
    return {
      ok: true,
      status,
      data: (obj.data as T) ?? ([] as unknown as T),
      message: msg,
      error: !status && msg ? msg : undefined,
    };
  }
  return {
    ok: true,
    status: false,
    data: [] as unknown as T,
    message: "Unexpected response format.",
  };
}

export async function getData<T = unknown>(
  url: string,
  options?: { signal?: AbortSignal; skipDedupe?: boolean },
): Promise<ApiResponse<T>> {
  const cleanUrl = url.replace(/^\/+/, "");
  const canDedupe = !options?.skipDedupe && !options?.signal;

  if (canDedupe) {
    const existing = inFlightGets.get(cleanUrl);
    if (existing) return existing as Promise<ApiResponse<T>>;
  }

  const req = (async (): Promise<ApiResponse<T>> => {
    try {
      const response = await apiClient.get(cleanUrl, {
        signal: options?.signal,
      });
      return normalizeResponse<T>(response.data);
    } catch (err) {
      const msg = extractErrorMessage(err);
      return {
        ok: false,
        status: false,
        data: [] as unknown as T,
        message: msg,
        error: msg,
      };
    } finally {
      if (canDedupe) inFlightGets.delete(cleanUrl);
    }
  })();

  if (canDedupe) {
    inFlightGets.set(cleanUrl, req as Promise<ApiResponse<unknown>>);
  }
  return req;
}

export async function postData<T = unknown>(
  url: string,
  body: unknown,
  options?: { signal?: AbortSignal },
): Promise<ApiResponse<T>> {
  try {
    const isFormData =
      typeof FormData !== "undefined" && body instanceof FormData;
    const response = await apiClient.post(url.replace(/^\/+/, ""), body, {
      signal: options?.signal,
      headers: isFormData
        ? { "Content-Type": "multipart/form-data" }
        : undefined,
    });
    return normalizeResponse<T>(response.data);
  } catch (err) {
    const msg = extractErrorMessage(err);
    return {
      ok: false,
      status: false,
      data: [] as unknown as T,
      message: msg,
      error: msg,
    };
  }
}

export { serverURL };
