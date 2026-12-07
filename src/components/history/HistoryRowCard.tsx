import { useState } from "react";
import { Trash2, ChevronDown, Clock3, Globe2 } from "lucide-react";
import type { ScanResult } from "../../api/types";
import { RiskBadge, VerdictBanner } from "../scanner/VerdictBanner";
import { expiresIn } from "../../utils/risk";
export function HistoryRowCard({ scan, onDelete }: { scan: ScanResult; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="history-item">
      <div className="history-row">
        <RiskBadge risk={scan.risk_level} />
        <button className="history-snippet" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span>{scan.sanitized_content}</span>
          <small>
            {new Date(scan.created_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}{" "}
            · {scan.scam_category}
          </small>
        </button>
        <span className="history-language">
          <Globe2 size={12} />
          {scan.detected_language}
        </span>
        <span className="expiry">
          <Clock3 size={12} />
          {expiresIn(scan.expires_at)}
        </span>
        <button
          className="icon-button"
          onClick={() => setOpen(!open)}
          aria-label={`${open ? "Collapse" : "Expand"} scan ${scan.id}`}
        >
          <ChevronDown size={16} className={open ? "rotate" : ""} />
        </button>
        <button
          className="icon-button delete-button"
          aria-label={`Delete scan ${scan.id}`}
          onClick={onDelete}
        >
          <Trash2 size={15} />
        </button>
      </div>
      {open && <VerdictBanner result={scan} compact />}
    </article>
  );
}
