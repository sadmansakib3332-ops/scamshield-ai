import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ShieldCheck,
  ScanLine,
  Link2,
  Fingerprint,
  Languages,
  LockKeyhole,
  Radar,
  ArrowRight,
  CircleHelp,
  Sparkles,
  ChevronRight,
  CircleAlert,
  X,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { InputType, ScanResult } from "../../api/types";
import { scansApi } from "../../api/scans";
import { errorMessage, isMockMode } from "../../api/client";
import { PageHeading } from "../layout/AppShell";
import { RevealBlock } from "../motion/SpectorMotion";
import { ScanComposer } from "./ScanComposer";
import { ScanProgressSteps } from "./ScanProgressSteps";
import { VerdictBanner } from "./VerdictBanner";
import { toast } from "sonner";

export function ScannerWorkspace({ notice = "" }: { notice?: string }) {
  const [content, setContent] = useState("");
  const [inputType, setInputType] = useState<InputType>("auto");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [dismissedNotice, setDismissedNotice] = useState("");
  const queryClient = useQueryClient();
  const [faq, setFaq] = useState(false);
  useEffect(() => {
    if (notice) {
      setDismissedNotice("");
      toast.info(notice);
    }
  }, [notice]);
  const scan = useMutation({
    mutationFn: () => scansApi.create(content, inputType),
    onSuccess: (data) => {
      setResult(data);
      void queryClient.invalidateQueries({ queryKey: ["scans"] });
      if (window.innerWidth < 1024)
        document.getElementById("verdict-region")?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
          block: "start",
        });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  return (
    <>
      <PageHeading
        eyebrow="YOUR PERSONAL SCAM DEFENSE"
        title="A little doubt. A lot of protection."
        description="Check suspicious links, messages, and emails before they catch you off guard."
      />
      {notice && dismissedNotice !== notice && (
        <div className="access-notice" role="alert">
          <CircleAlert size={16} />
          <span>{notice}</span>
          <button
            type="button"
            className="icon-button"
            aria-label="Dismiss access notice"
            onClick={() => setDismissedNotice(notice)}
          >
            <X size={14} />
          </button>
        </div>
      )}
      <div className="preview-notice">
        <Sparkles size={14} />
        <span>
          {isMockMode
            ? "You’re in the preview workspace. Try a sample to see ScamShield in action."
            : "Your secure workspace. Verify anything that feels a little off."}
        </span>
        <span className="preview-tag">{isMockMode ? "DEMO MODE" : "LIVE"}</span>
      </div>
      <div className="scanner-grid">
        <RevealBlock immediate className="input-column">
          <ScanComposer
            content={content}
            setContent={setContent}
            inputType={inputType}
            setInputType={setInputType}
            loading={scan.isPending}
            onScan={() => scan.mutate()}
          />
          <div className="privacy-mini">
            <div className="privacy-icon">
              <LockKeyhole size={18} />
            </div>
            <div>
              <h3>Your content stays yours.</h3>
              <p>
                Sensitive details are masked before analysis. Scan records are automatically deleted
                after 7 days.
              </p>
              <Link to="/history" className="editorial-link">
                You’re in control of your history <ArrowRight size={12} className="btn-arrow" />
              </Link>
            </div>
          </div>
        </RevealBlock>
        <RevealBlock immediate stagger={1}>
          <section id="verdict-region" className="panel verdict-panel" aria-live="polite">
            <div className="result-panel-label">
              <ScanLine size={16} />
              <span>Your scan result</span>
              <span className="result-status">
                <span className="status-dot status-dot-live" />
                {scan.isPending ? "Analyzing" : result ? "Analysis complete" : "Ready when you are"}
              </span>
            </div>
            {scan.isPending ? (
              <ScanProgressSteps />
            ) : result ? (
              <VerdictBanner result={result} />
            ) : (
              <div className="empty-verdict">
                <div className="shield-visual">
                  <div className="orbit orbit-one" />
                  <div className="orbit orbit-two" />
                  <span className="orbit-node node-one" />
                  <span className="orbit-node node-two" />
                  <span className="floating-link">
                    <Link2 size={17} />
                  </span>
                  <span className="floating-fingerprint">
                    <Fingerprint size={20} />
                  </span>
                  <div className="shield-core">
                    <ShieldCheck size={52} strokeWidth={1.3} />
                  </div>
                </div>
                <span className="small-label">CLARITY STARTS HERE</span>
                <h2>Not sure? Let’s check.</h2>
                <p>
                  Paste the content on the left. We’ll look for
                  <br className="desktop-break" /> scam signals and help you make a safer choice.
                </p>
                <div className="empty-capabilities">
                  <span>
                    <Radar size={14} />
                    Multi-source detection
                  </span>
                  <span>
                    <Languages size={14} />
                    English & বাংলা
                  </span>
                  <span>
                    <LockKeyhole size={14} />
                    Privacy-first analysis
                  </span>
                </div>
                <div className="empty-tip">
                  <CircleHelp size={15} />
                  <span>Trust your instinct. If something feels off, check it.</span>
                </div>
              </div>
            )}
          </section>
        </RevealBlock>
      </div>
      <RevealBlock>
        <section className="spector-dark-section">
          <div className="how-heading">
            <h2>Three checks. One clearer answer.</h2>
            <span>BUILT TO LOOK OUT FOR YOU</span>
          </div>
          <div className="feature-grid">
            {[
              {
                icon: Fingerprint,
                index: "01",
                title: "Personal details, protected",
                description:
                  "Phone numbers, OTPs, and sensitive information are masked before anything else.",
              },
              {
                icon: Radar,
                index: "02",
                title: "Known threats, uncovered",
                description:
                  "Suspicious links are checked against trusted threat feeds and known scam patterns.",
              },
              {
                icon: Languages,
                index: "03",
                title: "Context, not just keywords",
                description:
                  "Multilingual reasoning understands the message and explains the risk in your language.",
              },
            ].map(({ icon: Icon, index, title, description }, idx) => (
              <RevealBlock key={index} stagger={idx} className="feature-card">
                <div className="feature-top">
                  <span className="feature-icon">
                    <Icon size={20} strokeWidth={1.6} />
                  </span>
                  <span>{index}</span>
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </RevealBlock>
            ))}
          </div>
        </section>
      </RevealBlock>
      <div className="bottom-note">
        <div>
          <ShieldCheck size={16} />
          <span>Technology helps. Your awareness makes the difference.</span>
        </div>
        <button type="button" className="editorial-link" onClick={() => setFaq(!faq)}>
          What can ScamShield detect? <ChevronRight size={14} className="btn-arrow" />
        </button>
      </div>
      {faq && (
        <div className="info-panel">
          Check phishing messages, suspicious payment requests, account impersonation, and
          credential theft in English or Bengali.{" "}
          {isMockMode
            ? "Preview verdicts are illustrative, not real threat intelligence or AI analysis."
            : "A verdict is guidance, not a guarantee. Always verify with official sources."}
        </div>
      )}
    </>
  );
}
