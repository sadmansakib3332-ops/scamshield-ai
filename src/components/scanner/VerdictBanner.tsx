import {
  ShieldCheck,
  ShieldAlert,
  CircleAlert,
  Check,
  LockKeyhole,
  Globe2,
  Flag,
  ArrowRight,
  Sparkles,
  Radar,
  Info,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { RiskLevel, ScanResult } from "../../api/types";
import { ExtractedUrlChip } from "./ExtractedUrlChip";
import { RedFlagsList } from "./RedFlagsList";
import { SafetyActionsCard } from "./SafetyActionsCard";
export function RiskBadge({ risk }: { risk: RiskLevel }) {
  const Icon = risk === "high" ? ShieldAlert : risk === "medium" ? CircleAlert : ShieldCheck;
  return (
    <span className={`risk-badge risk-${risk}`}>
      <Icon size={13} />
      {risk.toUpperCase()} RISK
    </span>
  );
}
export function VerdictBanner({
  result,
  compact = false,
}: {
  result: ScanResult;
  compact?: boolean;
}) {
  return (
    <div className={`verdict ${compact ? "compact" : ""}`}>
      <div className={`verdict-banner risk-${result.risk_level}`}>
        <div className="verdict-banner-top">
          <RiskBadge risk={result.risk_level} />
          <span className="confidence">
            {result.confidence_score}% <span>confidence</span>
          </span>
        </div>
        <h2>
          {result.risk_level === "high"
            ? "This looks like a scam."
            : result.risk_level === "medium"
              ? "Proceed with caution."
              : "This looks safe."}
        </h2>
        <p>
          {result.risk_level === "high"
            ? "Stay a step ahead. Don’t engage with this content."
            : result.risk_level === "medium"
              ? "Take a moment to verify before you act."
              : "No common scam indicators were detected."}
        </p>
        <div className="confidence-track">
          <div style={{ width: `${result.confidence_score}%` }} />
        </div>
        <div className="verdict-badges">
          <span>
            <Globe2 size={12} />
            {result.detected_language}
          </span>
          <span>
            <LockKeyhole size={12} />
            PII Masked
          </span>
          {result.deterministic_override && (
            <span>
              <ShieldCheck size={12} />
              Verified Blocklist
            </span>
          )}
        </div>
      </div>
      {result.ai_degraded && (
        <div className="warning-banner">
          <CircleAlert size={16} />
          AI is unavailable. This verdict uses threat feeds and heuristics only.
        </div>
      )}
      {result.prompt_injection_flagged && (
        <div className="warning-banner">
          <Info size={16} />
          Potential instruction manipulation was detected and ignored.
        </div>
      )}
      <div className="result-body">
        <section className="result-section">
          <h3>
            <Sparkles size={16} />
            Here’s what we found
          </h3>
          <p lang={result.detected_language === "Bengali" ? "bn" : "en"}>{result.explanation}</p>
          <span className="category-tag">{result.scam_category}</span>
        </section>
        {result.extracted_urls.length > 0 && (
          <section className="result-section">
            <h3>
              <Radar size={16} />
              Detected links <span className="count-badge">{result.extracted_urls.length}</span>
            </h3>
            {result.extracted_urls.map((url) => (
              <ExtractedUrlChip key={url} url={url} />
            ))}
            <p className="tiny-note">Links are intentionally not clickable to keep you safe.</p>
          </section>
        )}
        <RedFlagsList flags={result.red_flags} />
        <SafetyActionsCard actions={result.recommended_actions} />
        <div className="result-sources">
          <span className="small-label">CHECKED WITH</span>
          {result.detection_sources.map((source) => (
            <span key={source}>
              <Check size={11} />
              {source}
            </span>
          ))}
          {result.cached && <span>Cached result</span>}
        </div>
        {!compact && (
          <Link className="report-result-button" to="/report" search={{ scan_id: result.id }}>
            <Flag size={15} />
            Report as Scam
            <ArrowRight size={15} />
          </Link>
        )}
      </div>
    </div>
  );
}
