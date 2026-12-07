import { createFileRoute, Outlet } from "@tanstack/react-router";
import { requireUser } from "../components/layout/ProtectedRoute";
import { AppShell } from "../components/layout/AppShell";
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: requireUser,
  component: () => (
    <AppShell>
      <Outlet />
    </AppShell>
  ),
});
