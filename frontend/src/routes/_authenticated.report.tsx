import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import {
  Flag,
  Send,
  Link2,
  MessageSquare,
  Mail,
  ShieldCheck,
  Clock3,
  ArrowUpRight,
} from "lucide-react";
import { reportsQuery, reportsApi } from "../api/reports";
import { scanQuery, scansQuery } from "../api/scans";
import { errorMessage } from "../api/client";
import type { ScamReport } from "../api/types";
import { PageHeading } from "../components/layout/AppShell";
import { RedactedText } from "../components/scanner/RedactedText";
import { KineticText } from "../components/motion/SpectorMotion";
import { toast } from "sonner";
function toReportType(inputType?: string): ScamReport["report_type"] {
  if (inputType === "url") return "url";
  if (inputType === "email") return "email";
  return "message";
}
export const Route = createFileRoute("/_authenticated/report")({
  validateSearch: (s: Record<string, unknown>): { scan_id?: number } =>
    Number(s["scan_id"]) ? { scan_id: Number(s["scan_id"]) } : {},
  loaderDeps: ({ search }) => ({ scan_id: search.scan_id }),
  loader: async ({ context, deps }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(reportsQuery()),
      context.queryClient.ensureQueryData(scansQuery()),
      ...(deps.scan_id
        ? [context.queryClient.ensureQueryData(scanQuery(deps.scan_id)).catch(() => null)]
        : []),
    ]);
  },
  head: () => ({
    meta: [
      { title: "Report a scam · ScamShield AI" },
      {
        name: "description",
        content: "Help protect the community by reporting suspicious content.",
      },
      { property: "og:title", content: "Report a scam to ScamShield AI" },
      { property: "og:description", content: "Your report could protect someone else." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  errorComponent: ({ error }) => <p>{errorMessage(error)}</p>,
  notFoundComponent: () => <p>Reports not found.</p>,
  component: Report,
});
function Report() {
  const { scan_id } = Route.useSearch();
  const { data: reports } = useSuspenseQuery(reportsQuery());
  const { data: scans } = useSuspenseQuery(scansQuery());
  const scanFromList = scans.data.find((s) => s.id === scan_id);
  const { data: fetchedScan } = useQuery({
    ...scanQuery(scan_id ?? 0),
    enabled: Boolean(scan_id && !scanFromList),
  });
  const scan = scanFromList ?? fetchedScan;
  const [payload, setPayload] = useState(scan?.sanitized_content ?? "");
  const [type, setType] = useState<ScamReport["report_type"]>(toReportType(scan?.input_type));
  const [notes, setNotes] = useState("");
  useEffect(() => {
    if (scan) {
      setPayload(scan.sanitized_content);
      setType(toReportType(scan.input_type));
    }
  }, [scan]);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: () =>
      reportsApi.create({
        report_type: type,
        payload,
        user_notes: notes,
        ...(scan_id ? { scan_id } : {}),
      }),
    onSuccess: async () => {
      setPayload("");
      setNotes("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["reports"] }),
        queryClient.invalidateQueries({ queryKey: ["admin"] }),
      ]);
      toast.success("Report submitted. Thank you for protecting the community.");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  return (
    <>
      <PageHeading
        eyebrow="STRONGER TOGETHER"
        title="Your report could protect someone else."
        description="Help us identify scams and keep the community one step ahead."
      />
      <div className="report-grid">
        <section className="panel">
          <div className="panel-heading">
            <span className="section-icon">
              <Flag size={20} />
            </span>
            <div>
              <h2>Report suspicious content</h2>
              <p>A small action. A safer community.</p>
            </div>
          </div>
          <form
            className="report-form"
            onSubmit={(e) => {
              e.preventDefault();
              mutation.mutate();
            }}
          >
            <label className="field-label" id="report-type-label">
              What are you reporting?
            </label>
            <div className="type-pills" role="group" aria-labelledby="report-type-label">
              {[
                { value: "url" as const, label: "URL", icon: Link2 },
                { value: "message" as const, label: "Message", icon: MessageSquare },
                { value: "email" as const, label: "Email", icon: Mail },
              ].map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  className={type === value ? "selected" : ""}
                  aria-pressed={type === value}
                  onClick={() => setType(value)}
                >
                  <Icon size={14} />
                  {label}
                </button>
              ))}
            </div>
            <div className="form-field">
              <label htmlFor="report-payload">Suspicious content</label>
              <textarea
                id="report-payload"
                required
                maxLength={10000}
                value={payload}
                onChange={(e) => setPayload(e.target.value)}
                aria-describedby="report-help"
                placeholder="Paste the suspicious link, message, or email…"
              />
            </div>
            <div className="form-field">
              <label htmlFor="report-notes">
                Additional details <span className="text-muted-foreground">(optional)</span>
              </label>
              <textarea
                id="report-notes"
                maxLength={2000}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                aria-describedby="report-help"
                placeholder="Where did you see this? What felt suspicious?"
                className="notes-area"
              />
            </div>
            <p id="report-help" className="input-help">
              <ShieldCheck size={14} />
              Personal details are masked. Never include passwords.
            </p>
            {scan && <span className="category-tag">Linked to scan #{scan.id}</span>}
            <button
              type="submit"
              className="primary-button"
              disabled={mutation.isPending || !payload.trim()}
            >
              <Send size={16} />
              <KineticText text={mutation.isPending ? "Submitting…" : "Submit report"} />
              <ArrowUpRight size={16} className="btn-arrow" />
            </button>
          </form>
        </section>
        <div>
          <section className="panel submitted-reports">
            <div className="panel-heading">
              <h2>My submitted reports</h2>
              <span className="count-badge">{reports.length}</span>
            </div>
            {reports.length ? (
              reports.map((report) => (
                <article key={report.id} className="submitted-report">
                  <div>
                    <span className="report-type">
                      <Flag size={13} />
                      {report.report_type}
                    </span>
                    <span className={`status-badge status-${report.status}`}>{report.status}</span>
                  </div>
                  <code>
                    <RedactedText text={report.payload} />
                  </code>
                  {report.user_notes && (
                    <p className="report-user-note">
                      <RedactedText text={report.user_notes} />
                    </p>
                  )}
                  <p>
                    <Clock3 size={12} />
                    {new Date(report.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}{" "}
                    · Report #{report.id}
                  </p>
                </article>
              ))
            ) : (
              <div className="empty-list">
                <Flag size={30} />
                <h3>No reports yet</h3>
                <p>Your submitted reports and review status will appear here.</p>
              </div>
            )}
          </section>
          <div className="report-explainer">
            <ShieldCheck size={24} />
            <h3>Every report makes a difference.</h3>
            <p>
              Our moderators review each report. Approved threats help improve detection and protect
              others.
            </p>
            <p className="tiny-note">
              Reporting is not an emergency service. If you have lost money, contact your bank and
              local authorities immediately.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
