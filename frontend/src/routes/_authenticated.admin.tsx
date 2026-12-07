import { useCallback } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { LayoutDashboard, Flag, Users, Radar, ShieldCheck } from "lucide-react";
import { requireAdmin } from "../components/layout/AdminRoute";
import { PageHeading } from "../components/layout/AppShell";
import { KpiCards } from "../components/admin/KpiCards";
import { RiskTrendChart } from "../components/admin/RiskTrendChart";
import { AdminReportQueue } from "../components/admin/AdminReportQueue";
import { AdminUserTable } from "../components/admin/AdminUserTable";
import { ThreatFeedControl } from "../components/admin/ThreatFeedControl";
import { analyticsQuery, queueQuery, usersQuery } from "../api/admin";
import { errorMessage, isMockMode } from "../api/client";
export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: (s: Record<string, unknown>): { tab?: string; search?: string } => {
    const tab =
      typeof s["tab"] === "string" && ["users", "feeds"].includes(s["tab"]) ? s["tab"] : undefined;
    const search = typeof s["search"] === "string" && s["search"] ? s["search"] : undefined;
    return {
      ...(tab !== undefined ? { tab } : {}),
      ...(search !== undefined ? { search } : {}),
    };
  },
  loaderDeps: ({ search }) => ({ search: search.search ?? "" }),
  beforeLoad: requireAdmin,
  loader: async ({ context, deps }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(analyticsQuery()),
      context.queryClient.ensureQueryData(queueQuery()),
      context.queryClient.ensureQueryData(usersQuery(deps.search)),
    ]);
  },
  head: () => ({
    meta: [
      { title: "Admin dashboard · ScamShield AI" },
      { name: "description", content: "Review threats, community reports, and account access." },
      { property: "og:title", content: "ScamShield AI Admin" },
      { property: "og:description", content: "Protect the community." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  errorComponent: ({ error }) => <p>{errorMessage(error)}</p>,
  notFoundComponent: () => <p>Dashboard not found.</p>,
  component: Admin,
});
function Admin() {
  const { tab, search } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(analyticsQuery());
  const activeTab = ["reports", "users", "feeds"].includes(tab ?? "") ? tab : "reports";
  const handleUserSearch = useCallback(
    (v: string) => {
      void navigate({ search: (prev) => ({ ...prev, search: v }), replace: true });
    },
    [navigate],
  );
  return (
    <>
      <PageHeading
        eyebrow="THE COMMUNITY’S SECOND LINE OF DEFENSE"
        title="A safer community starts with you."
        description="Monitor threats, review reports, and keep protection up to date."
      >
        <span className="language-badge">
          <ShieldCheck size={14} />
          Admin workspace
        </span>
      </PageHeading>
      {isMockMode && (
        <div className="preview-notice">
          <LayoutDashboard size={15} />
          <span>
            Preview analytics and moderation use illustrative sample data, not live threat
            intelligence.
          </span>
          <span className="preview-tag">DEMO MODE</span>
        </div>
      )}
      <KpiCards data={data} />
      <RiskTrendChart data={data} />
      <section className="panel admin-workspace">
        <div className="admin-tabs" role="tablist" aria-label="Admin workspace">
          {[
            { id: "reports", label: "Moderation Queue", icon: Flag },
            { id: "users", label: "User Management", icon: Users },
            { id: "feeds", label: "Threat Feeds", icon: Radar },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              aria-controls="admin-tab-panel"
              className={activeTab === id ? "active" : ""}
              onClick={() => void navigate({ search: (prev) => ({ ...prev, tab: id }) })}
            >
              <Icon size={15} />
              {label}
              {id === "reports" && <span className="count-badge">{data.pending_reports}</span>}
            </button>
          ))}
        </div>
        <div id="admin-tab-panel" role="tabpanel">
          {activeTab === "reports" ? (
            <AdminReportQueue />
          ) : activeTab === "users" ? (
            <AdminUserTable search={search ?? ""} onSearch={handleUserSearch} />
          ) : (
            <ThreatFeedControl syncedAt={data.last_feed_sync_at} />
          )}
        </div>
      </section>
    </>
  );
}
