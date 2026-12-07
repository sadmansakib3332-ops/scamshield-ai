import axios from "axios";
import { mockAdapter } from "./mockAdapter";
export const isMockMode =
  import.meta.env["VITE_USE_MOCK_API"] === "true" ||
  (!import.meta.env["VITE_API_BASE_URL"] && import.meta.env["VITE_USE_MOCK_API"] !== "false");
export function readToken(): string | null {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem("scamshield_token");
  return stored === "signed-out" ? null : (stored ?? (isMockMode ? "preview-admin-session" : null));
}
export const client = axios.create({
  baseURL: import.meta.env["VITE_API_BASE_URL"] || "http://127.0.0.1:8000/api/v1",
  timeout: 20000,
  ...(isMockMode ? { adapter: mockAdapter } : {}),
});
client.interceptors.request.use((config) => {
  const token = readToken();
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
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
      localStorage.setItem("scamshield_token", "signed-out");
      window.dispatchEvent(new Event("scamshield-signed-out"));
    }
    return Promise.reject(error);
  },
);
export function errorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string }>(error))
    return error.response?.data.message ?? "The service is unavailable. Please try again.";
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}
