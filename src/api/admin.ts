import { queryOptions } from "@tanstack/react-query";
import { client } from "./client";
import type { Analytics, Envelope, ScamReport, User } from "./types";
export const adminApi = {
  analytics: async () => (await client.get<Envelope<Analytics>>("/admin/analytics")).data.data,
  reports: async () =>
    (await client.get<Envelope<ScamReport[]>>("/admin/reports", { params: { status: "pending" } }))
      .data.data,
  moderate: async (
    id: number,
    action: "approve" | "reject",
    severity: "high" | "medium",
    admin_notes = "",
  ) => {
    await client.patch(`/admin/reports/${id}`, { action, severity, admin_notes });
  },
  users: async (search = "") =>
    (await client.get<Envelope<User[]>>("/admin/users", { params: { search } })).data.data,
  updateUser: async (id: number, changes: Partial<Pick<User, "role" | "is_active">>) => {
    await client.patch(`/admin/users/${id}`, changes);
  },
  sync: async () =>
    (
      await client.post<Envelope<{ synced_count: number; synced_at: string }>>(
        "/admin/threat-feeds/sync",
      )
    ).data.data,
};
export const analyticsQuery = () =>
  queryOptions({ queryKey: ["admin", "analytics"], queryFn: adminApi.analytics });
export const queueQuery = () =>
  queryOptions({ queryKey: ["admin", "reports"], queryFn: adminApi.reports });
export const usersQuery = (search = "") =>
  queryOptions({ queryKey: ["admin", "users", search], queryFn: () => adminApi.users(search) });
