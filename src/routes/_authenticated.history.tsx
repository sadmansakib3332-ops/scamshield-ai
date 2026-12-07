import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import {
  Search,
  Trash2,
  LockKeyhole,
  History as HistoryIcon,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { scansQuery, scansApi } from "../api/scans";
import { errorMessage } from "../api/client";
import { PageHeading } from "../components/layout/AppShell";
import { ConfirmDialog } from "../components/layout/ConfirmDialog";
import { HistoryRowCard } from "../components/history/HistoryRowCard";
import { toast } from "sonner";
type HistorySearch = { search?: string; risk?: string; page?: number };
function validateHistorySearch(s: Record<string, unknown>): HistorySearch {
  return {
    search: typeof s["search"] === "string" ? s["search"] : "",
    risk: typeof s["risk"] === "string" ? s["risk"] : "",
    page: Number(s["page"]) || 1,
  };
}
export const Route = createFileRoute("/_authenticated/history")({
  validateSearch: validateHistorySearch,
  loaderDeps: ({ search }) => ({
    search: search.search ?? "",
    risk: search.risk ?? "",
    page: search.page ?? 1,
  }),
  loader: async ({ context, deps }) => {
    await context.queryClient.ensureQueryData(
      scansQuery(
        deps.search,
        ["low", "medium", "high"].includes(deps.risk) ? deps.risk : "",
        Math.max(1, deps.page),
      ),
    );
  },
  head: () => ({
    meta: [
      { title: "Scan history · ScamShield AI" },
      { name: "description", content: "Review and manage your privacy-safe scan history." },
      { property: "og:title", content: "ScamShield AI Scan History" },
      { property: "og:description", content: "Your scans. Your control." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  errorComponent: ({ error }) => (
    <div className="info-panel">
      {errorMessage(error)}
      <button onClick={() => window.location.reload()}>Retry</button>
    </div>
  ),
  notFoundComponent: () => <p>History not found.</p>,
  component: History,
});
function History() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const risk = ["low", "medium", "high"].includes(search.risk ?? "") ? (search.risk ?? "") : "";
  const page = Math.max(1, search.page ?? 1);
  const { data } = useSuspenseQuery(scansQuery(search.search ?? "", risk, page));
  const queryClient = useQueryClient();
  const [deleting, setDeleting] = useState<number | "all" | null>(null);
  const mutation = useMutation({
    mutationFn: () => scansApi.remove(typeof deleting === "number" ? deleting : undefined),
    onSuccess: async () => {
      setDeleting(null);
      await queryClient.invalidateQueries({ queryKey: ["scans"] });
      toast.success("History deleted.");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  return (
    <>
      <PageHeading
        eyebrow="YOUR PRIVATE RECORD"
        title="Your scans. Your control."
        description="Revisit a verdict, spot patterns, or start fresh."
      />
      <div className="privacy-banner">
        <LockKeyhole size={18} />
        <span>
          All scan records are PII-masked and automatically deleted 7 days after creation.
        </span>
        <span className="privacy-badge">PRIVACY FIRST</span>
      </div>
      <section className="panel history-panel">
        <div className="filter-bar">
          <div className="search-field">
            <Search size={16} />
            <label className="sr-only" htmlFor="history-search">
              Search scan history
            </label>
            <input
              id="history-search"
              value={search.search}
              aria-describedby="history-summary"
              placeholder="Search your scans…"
              onChange={(e) =>
                void navigate({ search: (prev) => ({ ...prev, search: e.target.value, page: 1 }) })
              }
            />
          </div>
          <div className="risk-filters">
            {["All", "High", "Medium", "Low"].map((label) => (
              <button
                key={label}
                aria-pressed={risk === (label === "All" ? "" : label.toLowerCase())}
                className={risk === (label === "All" ? "" : label.toLowerCase()) ? "selected" : ""}
                onClick={() =>
                  void navigate({
                    search: (prev) => ({
                      ...prev,
                      risk: label === "All" ? "" : label.toLowerCase(),
                      page: 1,
                    }),
                  })
                }
              >
                {label}
              </button>
            ))}
          </div>
          <button
            className="text-button delete-button"
            disabled={!data.meta.total}
            onClick={() => setDeleting("all")}
          >
            <Trash2 size={14} />
            Clear all history
          </button>
        </div>
        <div className="history-table-heading">
          <span>RISK LEVEL</span>
          <span>SCANNED CONTENT</span>
          <span>LANGUAGE</span>
          <span>RETENTION</span>
        </div>
        {data.data.length ? (
          data.data.map((scan) => (
            <HistoryRowCard key={scan.id} scan={scan} onDelete={() => setDeleting(scan.id)} />
          ))
        ) : (
          <div className="empty-list">
            <HistoryIcon size={38} />
            <h2>No scans found</h2>
            <p>
              {search.search || risk
                ? "Try a different search or filter."
                : "No scans in the last 7 days. Your next safe step starts with a scan."}
            </p>
            <Link className="secondary-button" to="/scanner">
              Check something suspicious
              <ArrowRight size={15} />
            </Link>
          </div>
        )}
        <div className="list-footer" id="history-summary">
          <span>
            {data.meta.total} scan{data.meta.total === 1 ? "" : "s"} · Automatically deleted after 7
            days
          </span>
          <div className="pagination">
            <button
              aria-label="Previous page"
              disabled={page <= 1}
              onClick={() => void navigate({ search: (prev) => ({ ...prev, page: page - 1 }) })}
            >
              <ChevronLeft size={15} />
            </button>
            <span>
              {page} / {data.meta.last_page}
            </span>
            <button
              aria-label="Next page"
              disabled={page >= data.meta.last_page}
              onClick={() => void navigate({ search: (prev) => ({ ...prev, page: page + 1 }) })}
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </section>
      <ConfirmDialog
        open={deleting !== null}
        title={deleting === "all" ? "Clear all scan history?" : "Delete this scan?"}
        description="This permanently removes the selected records. This action cannot be undone."
        pending={mutation.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => mutation.mutate()}
      />
    </>
  );
}
