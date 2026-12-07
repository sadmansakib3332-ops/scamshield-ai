import { useState } from "react";
import { Trash2, ChevronDown, Clock3, Globe2 } from "lucide-react";
import type { ScanResult } from "../../api/types";
import { RiskBadge, VerdictBanner } from "../scanner/VerdictBanner";
import { RedactedText } from "../scanner/RedactedText";
import { expiresIn, formatLanguageLabel } from "../../utils/risk";
import { formatScamCategory } from "../../utils/scamCategories";
export function HistoryRowCard({ scan, onDelete }: { scan: ScanResult; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="history-item">
      <div className="history-row">
        <RiskBadge risk={scan.risk_level} />
        <button
          type="button"
          className="history-snippet"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span>
            <RedactedText text={scan.sanitized_content} />
          </span>
          <small>
            {new Date(scan.created_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}{" "}
            · {formatScamCategory(scan.scam_category)}
          </small>
        </button>
        <span className="history-language">
          <Globe2 size={12} />
          {formatLanguageLabel(scan.detected_language)}
        </span>
        <span className="expiry">
          <Clock3 size={12} />
          {expiresIn(scan.expires_at)}
        </span>
        <button
          type="button"
          className="icon-button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={`${open ? "Collapse" : "Expand"} scan ${scan.id}`}
        >
          <ChevronDown size={16} className={open ? "rotate" : ""} />
        </button>
        <button
          type="button"
          className="icon-button delete-button"
          aria-label={`Delete scan ${scan.id}`}
          onClick={onDelete}
        >
          <Trash2 size={15} />
        </button>
      </div>
      {open && (
        <div className="animate-slide-up">
          <VerdictBanner result={scan} compact />
        </div>
      )}
    </article>
  );
}
