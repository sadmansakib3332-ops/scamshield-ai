import { Link, useLocation } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  ShieldCheck,
  ScanLine,
  History,
  Flag,
  LayoutDashboard,
  LogOut,
  ChevronDown,
  Globe2,
  Menu,
  X,
  ArrowUpRight,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { isMockMode, errorMessage } from "../../api/client";
import { toast } from "sonner";
export function Brand() {
  return (
    <span className="brand">
      <span className="brand-symbol">
        <ShieldCheck size={22} strokeWidth={1.8} />
      </span>
      <span>
        ScamShield<span className="brand-ai"> AI</span>
      </span>
    </span>
  );
}
export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = useLocation({ select: (l) => l.pathname });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [info, setInfo] = useState(false);
  const links = [
    { to: "/scanner" as const, name: "Scanner", icon: ScanLine },
    { to: "/history" as const, name: "History", icon: History },
    { to: "/report" as const, name: "Report Scam", icon: Flag },
    ...(user?.role === "admin"
      ? [{ to: "/admin" as const, name: "Admin", icon: LayoutDashboard }]
      : []),
  ];
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="nav-inner">
          <Link to="/scanner" aria-label="ScamShield AI home">
            <Brand />
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {links.map(({ to, name, icon: Icon }) => (
              <Link key={to} to={to} className={`nav-link ${pathname === to ? "active" : ""}`}>
                <Icon size={16} />
                {name}
                {name === "Admin" && <span className="admin-tag">ADMIN</span>}
              </Link>
            ))}
          </nav>
          <div className="nav-account">
            <span className="avatar" aria-hidden="true">
              {user?.name
                .split(" ")
                .map((n) => n[0])
                .slice(0, 2)
                .join("")}
            </span>
            <span className="account-email" title={user?.email}>
              {user?.email}
            </span>
            <button
              type="button"
              className="logout-button"
              aria-label="Logout"
              title="Logout"
              onClick={() => void logout().catch((e) => toast.error(errorMessage(e)))}
            >
              <LogOut size={15} />
              <span className="logout-text">Logout</span>
            </button>
          </div>
          <button
            type="button"
            className="icon-button mobile-menu"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {mobileOpen && (
          <nav className="mobile-nav" aria-label="Mobile navigation">
            {links.map(({ to, name, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={`nav-link ${pathname === to ? "active" : ""}`}
              >
                <Icon size={17} />
                <span>{name}</span>
              </Link>
            ))}
          </nav>
        )}
      </header>
      <main className="main-container">{children}</main>
      <footer className="footer">
        <div>
          <ShieldCheck size={15} />
          <span>Your privacy comes first. Always.</span>
        </div>
        <div className="footer-links">
          <button type="button" onClick={() => setInfo(!info)}>
            How it works <ArrowUpRight size={12} />
          </button>
          <button type="button" onClick={() => setInfo(!info)}>
            Privacy & security
          </button>
          <span>© 2026 ScamShield AI</span>
        </div>
      </footer>
      {info && (
        <div className="footer-info" role="dialog" aria-label="How ScamShield AI works">
          ScamShield masks sensitive information, checks known threat indicators, and explains scam
          signals. Records expire after 7 days.{" "}
          {isMockMode
            ? "This is a sample-only frontend preview; no real AI or threat service is contacted."
            : "Analysis and retention are managed by your connected Laravel service."}
          <button type="button" onClick={() => setInfo(false)} aria-label="Close information">
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">
          <span className="status-dot" />
          {eyebrow}
        </div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="page-heading-side">
        {children ?? (
          <span className="language-badge">
            <Globe2 size={15} /> English & বাংলা <ChevronDown size={13} />
          </span>
        )}
      </div>
    </div>
  );
}
