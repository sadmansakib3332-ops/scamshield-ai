import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  Clock3,
  Fingerprint,
  Flag,
  Globe2,
  Languages,
  LockKeyhole,
  Radar,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { RedactedText } from "../scanner/RedactedText";
import { Brand } from "./AppShell";

const PIPELINE_STEPS = [
  {
    icon: Fingerprint,
    index: "01",
    title: "Personal details masked first",
    description:
      "Phone numbers, OTP codes, email addresses, and account digits are stripped to redacted tokens before storage or AI analysis.",
  },
  {
    icon: Radar,
    index: "02",
    title: "Threat intelligence verified",
    description:
      "Extracted links are matched against community blocklists, OpenPhish/PhishTank feeds, Google Safe Browsing, and URL heuristics without opening the link.",
  },
  {
    icon: Languages,
    index: "03",
    title: "English & বাংলা reasoning",
    description:
      "Detects social engineering cues, resists prompt injection, and explains red flags and safe next steps in the message’s own language.",
  },
];

const TRUST_GUARANTEES = [
  {
    icon: Clock3,
    title: "7-day auto-deletion",
    description:
      "Scan records expire automatically after 7 days, and you can delete individual scans or clear your entire history at any time.",
  },
  {
    icon: LockKeyhole,
    title: "Non-clickable threat links",
    description:
      "Suspicious URLs extracted during analysis are always rendered as inert code blocks—never clickable hyperlinks.",
  },
  {
    icon: Flag,
    title: "Moderator-verified blocklist",
    description:
      "Community scam reports stay isolated in review until an administrator approves and promotes confirmed indicators.",
  },
];

export function LandingPage() {
  const { user, authReady } = useAuth();
  const isSignedIn = authReady && user !== null;

  return (
    <div className="landing-page">
      <header className="topbar">
        <div className="nav-inner landing-nav-inner">
          <Link to="/" aria-label="ScamShield AI home">
            <Brand />
          </Link>
          <nav className="landing-links" aria-label="Landing navigation">
            <a href="#how-it-works">How it works</a>
            <a href="#trust-guarantees">Privacy & security</a>
          </nav>
          <div className="landing-actions">
            {isSignedIn ? (
              <>
                <Link to="/history" className="secondary-button">
                  History
                </Link>
                <Link to="/scanner" className="primary-button">
                  Open Scanner
                  <ArrowRight size={15} />
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="secondary-button">
                  Sign in
                </Link>
                <Link to="/register" className="primary-button">
                  Create account
                  <ArrowRight size={15} />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="landing-main">
        <section className="landing-hero">
          <div className="landing-hero-copy">
            <span className="eyebrow">
              <span className="status-dot" />
              PRIVACY-FIRST SCAM DEFENSE · ENGLISH & বাংলা
            </span>
            <h1>
              A little doubt.
              <br />
              <span>A lot of protection.</span>
            </h1>
            <p className="landing-lead">
              Check suspicious links, SMS alerts, and emails before you click or share a code.
              ScamShield AI masks your personal details, verifies threat feeds, and gives clear
              guidance in English and Bengali.
            </p>
            <div className="landing-cta-row">
              {isSignedIn ? (
                <>
                  <Link to="/scanner" className="primary-button landing-cta">
                    <Sparkles size={16} />
                    Open Scanner
                    <ArrowRight size={16} />
                  </Link>
                  <Link to="/report" className="secondary-button landing-cta">
                    Report a Scam
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="primary-button landing-cta">
                    <Sparkles size={16} />
                    Get started free
                    <ArrowRight size={16} />
                  </Link>
                  <Link to="/login" className="secondary-button landing-cta">
                    Sign in to workspace
                  </Link>
                </>
              )}
            </div>
            <div className="landing-highlights">
              <span>
                <LockKeyhole size={14} />
                PII masked automatically
              </span>
              <span>
                <Globe2 size={14} />
                Bilingual English & বাংলা
              </span>
              <span>
                <Clock3 size={14} />
                7-day history auto-prune
              </span>
            </div>
          </div>

          <aside className="panel landing-preview" aria-label="Sample verdict preview">
            <div className="result-panel-label">
              <ShieldCheck size={16} />
              <span>Sample Verdict Preview</span>
              <span className="result-status">
                <span className="status-dot" />
                Illustrative
              </span>
            </div>
            <div className="verdict-banner risk-high">
              <div className="verdict-banner-top">
                <span className="risk-badge risk-high">
                  <ShieldAlert size={13} />
                  HIGH RISK
                </span>
                <span className="confidence">
                  98% <span>confidence</span>
                </span>
              </div>
              <h2>This looks like a scam.</h2>
              <p>Stay a step ahead. Don’t engage with this content.</p>
              <div className="verdict-badges">
                <span>
                  <Globe2 size={12} />
                  English & বাংলা
                </span>
                <span className="pii-badge-pill">
                  <LockKeyhole size={12} />
                  PII Masked
                </span>
                <span className="blocklist-badge-pill">
                  <ShieldAlert size={12} />
                  Verified Blocklist
                </span>
              </div>
            </div>
            <div className="landing-preview-body">
              <div>
                <span className="small-label">SANITIZED PAYLOAD</span>
                <p className="sanitized-preview">
                  <RedactedText text="Urgent বিকাশ alert! Share OTP [REDACTED_OTP] or call [REDACTED_PHONE]" />
                </p>
              </div>
              <div>
                <span className="small-label">INERT LINK EXTRACTION</span>
                <div className="url-chip">
                  <code>https://bkash-verify.support/login</code>
                </div>
              </div>
              <div className="result-sources">
                <span className="small-label">CHECKS</span>
                <span>
                  <Check size={11} />
                  Threat feeds
                </span>
                <span>
                  <Check size={11} />
                  Heuristics
                </span>
                <span>
                  <Check size={11} />
                  Groq AI
                </span>
              </div>
            </div>
          </aside>
        </section>

        <section id="how-it-works" className="landing-section">
          <div className="how-heading">
            <h2>Three checks. One clearer answer.</h2>
            <span>BUILT TO LOOK OUT FOR YOU</span>
          </div>
          <div className="feature-grid">
            {PIPELINE_STEPS.map(({ icon: Icon, index, title, description }) => (
              <div className="feature-card" key={index}>
                <div className="feature-top">
                  <span className="feature-icon">
                    <Icon size={21} strokeWidth={1.6} />
                  </span>
                  <span>{index}</span>
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="trust-guarantees" className="landing-section">
          <div className="how-heading">
            <h2>Designed around safety and privacy</h2>
            <span>ZERO SSRF · ZERO UNMASKED PII</span>
          </div>
          <div className="feature-grid">
            {TRUST_GUARANTEES.map(({ icon: Icon, title, description }) => (
              <div className="feature-card" key={title}>
                <div className="feature-top">
                  <span className="feature-icon">
                    <Icon size={20} strokeWidth={1.6} />
                  </span>
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer landing-footer">
        <div>
          <ShieldCheck size={15} />
          <span>Your privacy comes first. Always.</span>
        </div>
        <div className="footer-links">
          <Link to="/login">Sign in</Link>
          <Link to="/register">Create account</Link>
          <span>© 2026 ScamShield AI · CSE4104 Project</span>
        </div>
      </footer>
    </div>
  );
}
