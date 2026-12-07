import axios from "axios";
import { mockAdapter } from "./mockAdapter";
export const isMockMode =
  import.meta.env["VITE_USE_MOCK_API"] === "true" ||
  (!import.meta.env["VITE_API_BASE_URL"] && import.meta.env["VITE_USE_MOCK_API"] !== "false");
const TOKEN_KEY = "scamshield_token";
function getStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    const store = window.localStorage;
    return typeof store?.getItem === "function" ? store : null;
  } catch {
    return null;
  }
}
export function readToken(): string | null {
  const store = getStorage();
  if (!store) return null;
  const stored = store.getItem(TOKEN_KEY);
  return stored === "signed-out" ? null : (stored ?? (isMockMode ? "preview-admin-session" : null));
}
export function writeToken(token: string): void {
  getStorage()?.setItem(TOKEN_KEY, token);
}
export function clearToken(): void {
  const store = getStorage();
  if (!store) return;
  if (isMockMode) store.setItem(TOKEN_KEY, "signed-out");
  else store.removeItem(TOKEN_KEY);
}
export const client = axios.create({
  baseURL: import.meta.env["VITE_API_BASE_URL"] || "http://127.0.0.1:8000/api/v1",
  timeout: 20000,
  ...(isMockMode ? { adapter: mockAdapter } : {}),
});
client.interceptors.request.use((config) => {
  const token = readToken();
  if (token && !config.headers.has("Authorization")) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});
client.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      typeof window !== "undefined"
    ) {
      const requestUrl = error.config?.url ?? "";
      const isAuthAttempt =
        requestUrl.includes("/auth/login") || requestUrl.includes("/auth/register");
      if (!isAuthAttempt) {
        clearToken();
        window.dispatchEvent(new Event("scamshield-signed-out"));
      }
    }
    return Promise.reject(error);
  },
);
interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string[]>;
}
export function errorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    const data = error.response?.data;
    if (data && typeof data === "object") {
      if (data.errors) {
        const firstFieldErrors = Object.values(data.errors).find(
          (messages) => Array.isArray(messages) && messages.length > 0,
        );
        if (firstFieldErrors?.[0]) return firstFieldErrors[0];
      }
      if (typeof data.message === "string" && data.message.trim()) return data.message;
    }
    if (error.response?.status === 429) {
      return "Too many requests. Please wait a moment and try again.";
    }
    return "The service is unavailable. Please try again.";
  }
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}
