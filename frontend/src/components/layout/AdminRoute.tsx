import { redirect } from "@tanstack/react-router";
import { requireUser } from "./ProtectedRoute";
export async function requireAdmin() {
  const { user } = await requireUser();
  if (user.role !== "admin")
    throw redirect({
      to: "/scanner",
      search: { notice: "Administrator access is required for this page." },
    });
  return { user };
}
