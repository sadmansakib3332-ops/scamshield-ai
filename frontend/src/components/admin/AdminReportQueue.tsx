import { useState } from "react";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Check, X, Flag, ChevronDown } from "lucide-react";
import { queueQuery, adminApi } from "../../api/admin";
import { errorMessage } from "../../api/client";
import { extractUrls } from "../../utils/risk";
import { ExtractedUrlChip } from "../scanner/ExtractedUrlChip";
import { RedactedText } from "../scanner/RedactedText";
import { toast } from "sonner";
export function AdminReportQueue() {
  const { data } = useSuspenseQuery(queueQuery());
  const queryClient = useQueryClient();
  const [severities, setSeverities] = useState<Record<number, "high" | "medium">>({});
  const [notesById, setNotesById] = useState<Record<number, string>>({});
  const [expanded, setExpanded] = useState<number | null>(null);
  const mutation = useMutation({
    mutationFn: ({ id, action }: { id: number; action: "approve" | "reject" }) =>
      adminApi.moderate(id, action, severities[id] ?? "high", notesById[id] ?? ""),
    onSuccess: async (_data, variables) => {
      setNotesById((prev) => {
        const next = { ...prev };
        delete next[variables.id];
        return next;
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin"] }),
        queryClient.invalidateQueries({ queryKey: ["reports"] }),
      ]);
      toast.success("Report reviewed.");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  return (
    <div className="admin-queue">
      <div className="workspace-description">
        <h3>Community reports</h3>
        <p>Review suspicious content and help stop the next scam.</p>
      </div>
      {data.length ? (
        data.map((report) => {
          const severity = severities[report.id] ?? "high";
          const notes = notesById[report.id] ?? "";
          const extractedUrls = extractUrls(report.payload);
          return (
            <article key={report.id} className="queue-report">
              <div className="queue-report-top">
                <div>
                  <span className="avatar small">{report.reporter_email[0]?.toUpperCase()}</span>
                  <div>
                    <strong>{report.reporter_email}</strong>
                    <p>
                      Report #{report.id} · {report.report_type} ·{" "}
                      {new Date(report.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <span className="status-badge status-pending">Pending</span>
              </div>
              <code className="queue-payload">
                <RedactedText text={report.payload} />
              </code>
              {extractedUrls.map((url) => (
                <ExtractedUrlChip key={url} url={url} />
              ))}
              <button
                type="button"
                className="text-button"
                aria-expanded={expanded === report.id}
                onClick={() => setExpanded(expanded === report.id ? null : report.id)}
              >
                Review details
                <ChevronDown size={13} />
              </button>
              {expanded === report.id && (
                <div className="moderation-details">
                  <p>
                    {report.user_notes ? (
                      <RedactedText text={report.user_notes} />
                    ) : (
                      "No additional details provided."
                    )}
                  </p>
                  <label htmlFor={`notes-${report.id}`}>Moderator notes (optional)</label>
                  <input
                    id={`notes-${report.id}`}
                    value={notes}
                    onChange={(e) =>
                      setNotesById((prev) => ({ ...prev, [report.id]: e.target.value }))
                    }
                    aria-describedby={`report-${report.id}-help`}
                  />
                  <span className="tiny-note" id={`report-${report.id}-help`}>
                    Notes are sent with your moderation decision.
                  </span>
                </div>
              )}
              <div className="queue-actions">
                <label className="sr-only" htmlFor={`severity-${report.id}`}>
                  Severity for report {report.id}
                </label>
                <select
                  id={`severity-${report.id}`}
                  value={severity}
                  onChange={(e) =>
                    setSeverities((prev) => ({
                      ...prev,
                      [report.id]: e.target.value === "medium" ? "medium" : "high",
                    }))
                  }
                  aria-describedby={`severity-help-${report.id}`}
                >
                  <option value="high">High severity</option>
                  <option value="medium">Medium severity</option>
                </select>
                <span className="sr-only" id={`severity-help-${report.id}`}>
                  Risk level assigned to an approved threat.
                </span>
                <button
                  type="button"
                  className="approve-button"
                  disabled={mutation.isPending}
                  onClick={() => mutation.mutate({ id: report.id, action: "approve" })}
                >
                  <Check size={14} />
                  Approve & Block
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  disabled={mutation.isPending}
                  onClick={() => mutation.mutate({ id: report.id, action: "reject" })}
                >
                  <X size={14} />
                  Reject
                </button>
              </div>
            </article>
          );
        })
      ) : (
        <div className="empty-list">
          <Flag size={36} />
          <h2>You’re all caught up.</h2>
          <p>No pending scam reports.</p>
        </div>
      )}
    </div>
  );
}
