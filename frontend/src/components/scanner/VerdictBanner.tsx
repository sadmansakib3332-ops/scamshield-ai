import { useEffect, useState } from "react";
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
  FileText,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { RiskLevel, ScanResult } from "../../api/types";
import { formatLanguageLabel, isBengaliLanguage } from "../../utils/risk";
import { formatScamCategory } from "../../utils/scamCategories";
import { CountUp } from "../motion/SpectorMotion";
import { ExtractedUrlChip } from "./ExtractedUrlChip";
import { RedactedText } from "./RedactedText";
import { RedFlagsList } from "./RedFlagsList";
import { SafetyActionsCard } from "./SafetyActionsCard";

export function RiskBadge({ risk }: { risk: RiskLevel }) {
  const Icon = risk === "high" ? ShieldAlert : risk === "medium" ? CircleAlert : ShieldCheck;
  return (
    <span className={`risk-badge risk-${risk} animate-pop`}>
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
  const targetScore = Math.max(0, Math.min(100, Math.round(result.confidence_score)));
  const [meterWidth, setMeterWidth] = useState(0);
  useEffect(() => {
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setMeterWidth(targetScore);
      return;
    }
    setMeterWidth(0);
    const frame = requestAnimationFrame(() => setMeterWidth(targetScore));
    return () => cancelAnimationFrame(frame);
  }, [result.id, targetScore]);
  const isBengali = isBengaliLanguage(result.detected_language);
  const uniqueUrls = Array.from(new Set(result.extracted_urls));
  return (
    <div className={`verdict ${compact ? "compact" : ""}`}>
      <div className={`verdict-banner risk-${result.risk_level}`}>
        <div className="verdict-banner-top">
          <RiskBadge risk={result.risk_level} />
          <span className="confidence">
            <CountUp value={targetScore} suffix="%" /> <span>confidence</span>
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
        <div
          className="confidence-track"
          role="progressbar"
          aria-label="Confidence score"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={targetScore}
        >
          <div style={{ width: `${meterWidth}%` }} />
        </div>
        <div className="verdict-badges">
          <span>
            <Globe2 size={12} />
            {formatLanguageLabel(result.detected_language)}
          </span>
          <span className="pii-badge-pill">
            <LockKeyhole size={12} />
            PII Masked
          </span>
          {result.deterministic_override && (
            <span className="blocklist-badge-pill">
              <ShieldAlert size={12} />
              Verified Blocklist
            </span>
          )}
        </div>
      </div>
      {result.ai_degraded && (
        <div className="warning-banner" role="status">
          <CircleAlert size={16} />
          AI is unavailable. This verdict uses threat feeds and heuristics only.
        </div>
      )}
      {result.prompt_injection_flagged && (
        <div className="warning-banner" role="status">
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
          <p lang={isBengali ? "bn" : "en"}>{result.explanation}</p>
          <span className="category-tag">{formatScamCategory(result.scam_category)}</span>
        </section>
        {result.sanitized_content && (
          <section className="result-section">
            <h3>
              <FileText size={16} />
              Analyzed content (PII masked)
            </h3>
            <p className="sanitized-preview" lang={isBengali ? "bn" : "en"}>
              <RedactedText text={result.sanitized_content} />
            </p>
          </section>
        )}
        {uniqueUrls.length > 0 && (
          <section className="result-section">
            <h3>
              <Radar size={16} />
              Detected links <span className="count-badge">{uniqueUrls.length}</span>
            </h3>
            {uniqueUrls.map((url) => (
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
            <ArrowRight size={15} className="btn-arrow" />
          </Link>
        )}
      </div>
    </div>
  );
}
