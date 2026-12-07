import type { CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  ExternalLink,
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
import { KineticText, MarqueeStrip, RevealBlock } from "../motion/SpectorMotion";
import { Brand } from "./AppShell";

const PIPELINE_STEPS = [
  {
    icon: Fingerprint,
    index: "01",
    title: "How are personal details masked first?",
    description:
      "Phone numbers, OTP codes, email addresses, and account digits are stripped to redacted tokens like [REDACTED_OTP] and [REDACTED_PHONE] before storage or AI analysis.",
  },
  {
    icon: Radar,
    index: "02",
    title: "How are links verified against threat intelligence?",
    description:
      "Extracted links are matched against community blocklists, OpenPhish and PhishTank feeds, Google Safe Browsing, and URL heuristics without ever opening or fetching the target link.",
  },
  {
    icon: Languages,
    index: "03",
    title: "How does bilingual English & বাংলা reasoning work?",
    description:
      "ScamShield AI detects social engineering cues, resists prompt injection attempts, and explains red flags and safe next steps in the message’s own language.",
  },
];

const TRUST_GUARANTEES = [
  {
    icon: Clock3,
    index: "01",
    title: "7-day auto-deletion",
    description:
      "Scan records expire automatically after 7 days, and you can delete individual scans or clear your entire history at any time.",
  },
  {
    icon: LockKeyhole,
    index: "02",
    title: "Non-clickable threat links",
    description:
      "Suspicious URLs extracted during analysis are always rendered as inert code blocks—never clickable hyperlinks.",
  },
  {
    icon: Flag,
    index: "03",
    title: "Moderator-verified blocklist",
    description:
      "Community scam reports stay isolated in review until an administrator approves and promotes confirmed indicators.",
  },
];

const COMPARISON_ROWS = [
  {
    feature: "Automatic PII redaction before analysis",
    scamshield: "Masks OTPs, phones & emails first",
    manual: "None (full text exposed)",
    expander: "None",
  },
  {
    feature: "Threat feed & blocklist checks",
    scamshield: "OpenPhish, PhishTank, Safe Browsing & local blocklist",
    manual: "Manual search only",
    expander: "Redirect hop only",
  },
  {
    feature: "Bilingual English & বাংলা guidance",
    scamshield: "Explains red flags & next steps in both languages",
    manual: "Depends on reader",
    expander: "Not supported",
  },
  {
    feature: "Inert URL safety (Zero SSRF)",
    scamshield: "Non-clickable code blocks, never visits links",
    manual: "Risk of accidental click",
    expander: "Resolves live URLs",
  },
  {
    feature: "Automatic history retention limit",
    scamshield: "7-day auto-expiry + one-click delete",
    manual: "Manual cleanup",
    expander: "Varies / persistent logs",
  },
];

const FAQ_ITEMS = [
  {
    question: "What is ScamShield AI and who should use it?",
    answer:
      "ScamShield AI is a privacy-first scam and phishing detection web application built for everyday consumers, mobile financial service users, online shoppers, and moderation teams checking suspicious SMS alerts, emails, and URLs in English and Bengali.",
  },
  {
    question: "How do I check a suspicious bKash, SMS, or delivery link safely?",
    answer:
      "Copy the suspicious text or URL without opening the link, paste it into the ScamShield AI scanner (up to 10,000 characters), and run analysis. ScamShield extracts URLs as non-clickable code blocks and checks them against OpenPhish, PhishTank, Google Safe Browsing, and URL heuristics.",
  },
  {
    question: "Should I paste messages that still contain my phone number or OTP?",
    answer:
      "ScamShield AI automatically replaces phone numbers, OTP codes, email addresses, and account digits with tokens like [REDACTED_OTP] and [REDACTED_PHONE] before storage or AI inference, though you should still never include passwords.",
  },
  {
    question: "How long does ScamShield AI keep my scan history?",
    answer:
      "All scan records automatically expire and are scheduled for deletion 7 days after creation. You can also delete individual scans or clear your entire scan history at any time.",
  },
  {
    question: "Does ScamShield AI support Bengali (বাংলা) scam messages?",
    answer:
      "Yes. ScamShield AI detects both English and Bengali messages, flags mobile financial fraud and prompt manipulation attempts, and returns red flags and recommended safety actions in the message’s own language.",
  },
];

const TICKER_ITEMS = [
  "Privacy-first scam defense",
  "Automatic PII redaction",
  "OpenPhish & PhishTank feeds",
  "Google Safe Browsing",
  "Bilingual English & বাংলা",
  "Zero SSRF inert link extraction",
  "7-day auto-expiry",
];

export function LandingPage() {
  const { user, authReady } = useAuth();
  const isSignedIn = authReady && user !== null;

  return (
    <div className="landing-page">
      <header className="topbar">
        <div className="nav-inner landing-nav-inner">
          <Link to="/" aria-label="ScamShield AI home" data-cursor="brand">
            <Brand />
          </Link>
          <nav className="landing-links" aria-label="Landing navigation">
            <a href="#how-it-works" className="editorial-link">
              <KineticText text="How it works" />
            </a>
            <a href="#trust-guarantees" className="editorial-link">
              <KineticText text="Privacy & security" />
            </a>
            <a href="#faq" className="editorial-link">
              <KineticText text="FAQ" />
            </a>
          </nav>
          <div className="landing-actions">
            {isSignedIn ? (
              <>
                <Link to="/history" className="secondary-button">
                  History
                </Link>
                <Link to="/scanner" className="secondary-button">
                  Open Scanner
                  <ArrowRight size={14} className="btn-arrow" />
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="editorial-link text-[12px] font-semibold px-[8px]">
                  Sign in
                </Link>
                <Link to="/register" className="secondary-button">
                  Create account
                  <ArrowRight size={14} className="btn-arrow" />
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
              <span className="status-dot status-dot-live" />
              PRIVACY-FIRST SCAM DEFENSE · ENGLISH & বাংলা · UPDATED DEC 8, 2026
            </span>
            <h1>
              <span className="spector-line-mask">
                <span
                  className="spector-line-inner"
                  style={{ "--stagger-index": 0 } as CSSProperties}
                >
                  Privacy-first scam detection,
                </span>
              </span>
              <span className="spector-line-mask">
                <span
                  className="spector-line-inner hero-serif"
                  style={{ "--stagger-index": 1 } as CSSProperties}
                >
                  built for your protection.
                </span>
              </span>
            </h1>
            <p className="landing-lead">
              ScamShield AI is a cybersecurity scam and phishing scanner for consumers, mobile
              banking users, and moderation teams. Check suspicious SMS alerts, links, and emails in
              English and Bengali before you click or share a code.
            </p>
            <div className="landing-cta-row">
              {isSignedIn ? (
                <>
                  <Link to="/scanner" className="primary-button landing-cta" data-cursor="cta">
                    <Sparkles size={15} />
                    <KineticText text="Open Scanner" />
                    <ArrowRight size={15} className="btn-arrow" />
                  </Link>
                  <Link to="/report" className="editorial-link font-semibold text-[14px]">
                    Report a Scam
                    <ArrowRight size={14} className="btn-arrow" />
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="primary-button landing-cta" data-cursor="cta">
                    <Sparkles size={15} />
                    <KineticText text="Get started free" />
                    <ArrowRight size={15} className="btn-arrow" />
                  </Link>
                  <Link to="/login" className="editorial-link font-semibold text-[14px]">
                    Sign in to workspace
                    <ArrowRight size={14} className="btn-arrow" />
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

          <RevealBlock immediate>
            <aside className="panel landing-preview" aria-label="Sample verdict preview">
              <div className="result-panel-label">
                <ShieldCheck size={16} />
                <span>Sample Verdict Preview</span>
                <span className="result-status">
                  <span className="status-dot status-dot-live" />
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
                <p className="verdict-headline">This looks like a scam.</p>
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
          </RevealBlock>
        </section>

        <RevealBlock immediate>
          <section className="spector-summary-box" aria-labelledby="what-is-scamshield">
            <div className="summary-grid">
              <div>
                <span className="small-label">KEY TAKEAWAY · DEFINITION</span>
                <h2 id="what-is-scamshield">What is ScamShield AI and who is it for?</h2>
                <p>
                  <strong>ScamShield AI</strong> is a privacy-first scam and phishing detection
                  application designed for everyday consumers, mobile wallet users, online shoppers,
                  and community moderators. In a single scan, it redacts personal data, cross-checks
                  live threat feeds without opening risky links, and explains warning signs in plain
                  English or Bengali.
                </p>
              </div>
              <ul className="summary-checklist">
                <li>
                  <Check size={15} />
                  <span>
                    <strong>Consumers & wallet users:</strong> Verify urgent bKash, Nagad, or bank
                    OTP messages before responding.
                  </span>
                </li>
                <li>
                  <Check size={15} />
                  <span>
                    <strong>Online shoppers:</strong> Inspect parcel delivery, invoice, and
                    marketplace links up to 10,000 characters safely.
                  </span>
                </li>
                <li>
                  <Check size={15} />
                  <span>
                    <strong>Security moderators:</strong> Review community scam reports and promote
                    verified domains to the blocklist.
                  </span>
                </li>
              </ul>
            </div>
          </section>
        </RevealBlock>

        <div className="landing-marquee-wrap">
          <MarqueeStrip items={TICKER_ITEMS} />
        </div>

        <RevealBlock>
          <section id="how-it-works" className="spector-dark-section">
            <div className="how-heading">
              <div>
                <h2>How does ScamShield AI check a suspicious message or link?</h2>
                <p className="how-lead-answer">
                  Every submission goes through a deterministic 3-step pipeline: PII masking runs
                  first, extracted URLs are matched against threat feeds inertly, and bilingual AI
                  reasoning summarizes the verdict.
                </p>
              </div>
              <span>BUILT TO LOOK OUT FOR YOU</span>
            </div>
            <div className="feature-grid">
              {PIPELINE_STEPS.map(({ icon: Icon, index, title, description }, idx) => (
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
            <div className="citation-strip">
              <span className="small-label">EXTERNAL THREAT & SECURITY REFERENCES</span>
              <div className="citation-links">
                <a
                  href="https://openphish.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="citation-link"
                >
                  OpenPhish Threat Intelligence <ExternalLink size={12} />
                </a>
                <a
                  href="https://phishtank.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="citation-link"
                >
                  PhishTank Verified Phishing Feed <ExternalLink size={12} />
                </a>
                <a
                  href="https://safebrowsing.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="citation-link"
                >
                  Google Safe Browsing <ExternalLink size={12} />
                </a>
                <a
                  href="https://owasp.org/www-community/attacks/Social_Engineering"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="citation-link"
                >
                  OWASP Social Engineering Guide <ExternalLink size={12} />
                </a>
              </div>
            </div>
          </section>
        </RevealBlock>

        <RevealBlock>
          <section id="comparison" className="landing-section">
            <div className="how-heading">
              <div>
                <h2>How does ScamShield AI compare to manual link checking?</h2>
                <p className="how-lead-answer">
                  Unlike opening a link directly or pasting private texts into generic tools,
                  ScamShield AI masks sensitive identifiers first and keeps suspicious URLs inert.
                </p>
              </div>
              <span>DECISION COMPARISON</span>
            </div>
            <div className="panel comparison-panel">
              <table className="comparison-table">
                <thead>
                  <tr>
                    <th scope="col">Protection capability</th>
                    <th scope="col">ScamShield AI</th>
                    <th scope="col">Manual inspection</th>
                    <th scope="col">Generic URL expander</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature}>
                      <th scope="row">{row.feature}</th>
                      <td className="comparison-highlight">{row.scamshield}</td>
                      <td>{row.manual}</td>
                      <td>{row.expander}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </RevealBlock>

        <RevealBlock>
          <section id="trust-guarantees" className="spector-sand-section">
            <div className="how-heading">
              <div>
                <h2>Why is ScamShield AI safe for checking sensitive messages?</h2>
                <p className="how-lead-answer">
                  ScamShield AI enforces strict data minimization: personal tokens are redacted on
                  ingest, extracted links cannot be clicked, and all scan records auto-expire after
                  7 days.
                </p>
              </div>
              <span>ZERO SSRF · ZERO UNMASKED PII</span>
            </div>
            <div className="feature-grid">
              {TRUST_GUARANTEES.map(({ icon: Icon, index, title, description }, idx) => (
                <RevealBlock key={title} stagger={idx} className="feature-card">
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
            <div className="evidence-strip">
              <span className="small-label">TESTED BENCHMARKS & FIRST-HAND VERIFICATION</span>
              <p>
                Verified in automated test suites across Bengali bKash/Nagad OTP lures, English
                delivery-fee phishing (<code>delivery-update.support</code>), prompt-injection
                overrides, and 7-day retention timestamps—ensuring deterministic blocklist matches
                override uncertain AI responses.
              </p>
            </div>
          </section>
        </RevealBlock>

        <RevealBlock>
          <section id="faq" className="landing-section">
            <div className="how-heading">
              <div>
                <h2>Frequently asked questions about scam detection</h2>
                <p className="how-lead-answer">
                  Direct answers to common questions about checking suspicious links, privacy
                  redaction, Bengali support, and scan history retention.
                </p>
              </div>
              <span>AEO · CLEAR ANSWERS</span>
            </div>
            <div className="faq-grid">
              {FAQ_ITEMS.map((item, idx) => (
                <RevealBlock key={item.question} stagger={idx} className="panel faq-card">
                  <h3>{item.question}</h3>
                  <p>{item.answer}</p>
                </RevealBlock>
              ))}
            </div>
          </section>
        </RevealBlock>
      </main>

      <footer className="footer landing-footer">
        <div>
          <ShieldCheck size={15} />
          <span>Your privacy comes first. Always. · Last updated December 8, 2026</span>
        </div>
        <div className="footer-links">
          <Link to="/login" className="editorial-link">
            Sign in
            <ArrowUpRight size={13} className="btn-arrow" />
          </Link>
          <Link to="/register" className="editorial-link">
            Create account
            <ArrowUpRight size={13} className="btn-arrow" />
          </Link>
          <span>© 2026 ScamShield AI · CSE4104 Project</span>
        </div>
      </footer>
    </div>
  );
}
