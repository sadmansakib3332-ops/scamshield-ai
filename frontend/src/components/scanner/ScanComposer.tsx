import { useRef } from "react";
import {
  Sparkles,
  Link2,
  MessageSquare,
  Mail,
  WandSparkles,
  ArrowRight,
  Clipboard,
  X,
  LockKeyhole,
  Package,
  ShieldCheck,
} from "lucide-react";
import type { InputType } from "../../api/types";
import { samples } from "../../utils/risk";
import { KineticText } from "../motion/SpectorMotion";
import { toast } from "sonner";

export function ScanComposer({
  content,
  setContent,
  inputType,
  setInputType,
  loading,
  onScan,
}: {
  content: string;
  setContent: (v: string) => void;
  inputType: InputType;
  setInputType: (v: InputType) => void;
  loading: boolean;
  onScan: () => void;
}) {
  const textarea = useRef<HTMLTextAreaElement>(null);
  const tooLong = content.length > 10000;
  const types = [
    { value: "auto" as const, label: "Auto-Detect", icon: WandSparkles },
    { value: "url" as const, label: "URL", icon: Link2 },
    { value: "text" as const, label: "Message", icon: MessageSquare },
    { value: "email" as const, label: "Email", icon: Mail },
  ];
  return (
    <section className="panel composer-panel">
      <div className="panel-heading">
        <span className="section-icon">
          <ScanIcon />
        </span>
        <div>
          <h2>Check something suspicious</h2>
          <p>A second opinion, before you click.</p>
        </div>
      </div>
      <div className="composer-body">
        <label className="field-label" id="input-type-label">
          What would you like to check?
        </label>
        <div className="type-pills" role="group" aria-labelledby="input-type-label">
          {types.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={inputType === value}
              disabled={loading}
              className={inputType === value ? "selected" : ""}
              onClick={() => setInputType(value)}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>
        <label htmlFor="scan-content" className="sr-only">
          Suspicious content
        </label>
        <div className={`textarea-wrap ${tooLong ? "has-error" : ""}`}>
          <textarea
            id="scan-content"
            ref={textarea}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={10000}
            disabled={loading}
            aria-describedby="scan-help"
            aria-invalid={tooLong || undefined}
            placeholder={
              "Paste a suspicious message, email, or link here...\n\nসন্দেহজনক মেসেজ বা লিংক এখানে পেস্ট করুন..."
            }
          />
          <div className="textarea-bottom">
            <button
              type="button"
              className="paste-button"
              disabled={loading}
              onClick={async () => {
                try {
                  setContent((await navigator.clipboard.readText()).slice(0, 10000));
                  textarea.current?.focus();
                } catch {
                  toast.info("Use Ctrl+V or ⌘V to paste your content.");
                }
              }}
            >
              <Clipboard size={13} />
              Paste content
            </button>
            <span>
              {content.length.toLocaleString()}{" "}
              <span className="text-muted-foreground">/ 10,000</span>
            </span>
            {content && (
              <button
                type="button"
                className="icon-button"
                aria-label="Clear input"
                disabled={loading}
                onClick={() => setContent("")}
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>
        <p id="scan-help" className={tooLong ? "form-error input-help" : "input-help"}>
          <LockKeyhole size={13} />
          {tooLong
            ? "Content must be 10,000 characters or fewer."
            : "Phone numbers, OTPs, and personal details are masked."}
        </p>
        <button
          type="button"
          className="primary-button analyze-button"
          onClick={onScan}
          disabled={loading || !content.trim() || tooLong}
          data-cursor="cta"
        >
          <Sparkles size={16} />
          <KineticText text={loading ? "Analyzing your content…" : "Analyze for Scams"} />
          <ArrowRight size={16} className="btn-arrow" />
        </button>
        <div className="samples">
          <span className="small-label">JUST EXPLORING? TRY A SAMPLE</span>
          <div className="sample-buttons">
            <button type="button" disabled={loading} onClick={() => setContent(samples.english)}>
              <Package size={13} />
              English Delivery Scam
            </button>
            <button type="button" disabled={loading} onClick={() => setContent(samples.bengali)}>
              <MessageSquare size={13} />
              Bengali bKash Scam
            </button>
            <button type="button" disabled={loading} onClick={() => setContent(samples.safe)}>
              <ShieldCheck size={13} />
              Safe Message
            </button>
          </div>
        </div>
      </div>
      <div className="composer-footer">
        <span className="status-dot status-dot-live" />
        <span>No judgment. No data sharing. Just clarity.</span>
      </div>
    </section>
  );
}

function ScanIcon() {
  return <WandSparkles size={18} />;
}
