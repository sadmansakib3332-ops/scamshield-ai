import { redirect } from "@tanstack/react-router";
import { authApi } from "../../api/auth";
import { clearToken, readToken } from "../../api/client";
export async function requireUser() {
  if (!readToken()) throw redirect({ to: "/login" });
  try {
    const user = await authApi.me();
    if (!user.is_active) throw new Error("Suspended");
    return { user };
  } catch {
    clearToken();
    throw redirect({ to: "/login" });
  }
}
