import { useState } from "react";
import { Link, useNavigate, useHydrated } from "@tanstack/react-router";
import {
  ShieldCheck,
  ArrowRight,
  LockKeyhole,
  Languages,
  Eye,
  EyeOff,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { authApi } from "../../api/auth";
import { isMockMode, errorMessage } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { Brand } from "./AppShell";
export function AuthForm({ register = false }: { register?: boolean }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [show, setShow] = useState(false);
  const [validationError, setValidationError] = useState("");
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const hydrated = useHydrated();
  const mutation = useMutation({
    mutationFn: () =>
      register
        ? authApi.register({ name, email, password, password_confirmation: confirmation })
        : authApi.login(email, password),
    onSuccess: async (data) => {
      await setSession(data.token, data.user);
      await navigate({ to: "/scanner" });
    },
  });
  const activeError = validationError || (mutation.isError ? errorMessage(mutation.error) : "");
  const clearErrors = () => {
    if (validationError) setValidationError("");
    if (mutation.isError) mutation.reset();
  };
  return (
    <div className="auth-page">
      <header>
        <Brand />
        <span className="small-label">YOUR PERSONAL SCAM DEFENSE</span>
      </header>
      <main className="auth-main">
        <section className="auth-story">
          <span className="eyebrow">
            <span className="status-dot" />
            SAFER DIGITAL LIFE
          </span>
          <h1>
            A little doubt.
            <br />
            <span>A lot of protection.</span>
          </h1>
          <p>
            Scams are getting smarter.
            <br />
            So can your second opinion.
          </p>
          <div className="auth-shield">
            <ShieldCheck size={100} strokeWidth={1} />
          </div>
          <div className="auth-points">
            <span>
              <LockKeyhole size={17} />
              Privacy-first, always
            </span>
            <span>
              <Languages size={17} />
              Made for English & বাংলা
            </span>
          </div>
        </section>
        <section className="panel auth-card">
          <div className="auth-tabs">
            <Link to="/login" className={!register ? "active" : ""}>
              Sign in
            </Link>
            <Link to="/register" className={register ? "active" : ""}>
              Create account
            </Link>
          </div>
          <h2>{register ? "Your safer journey starts here." : "Welcome back."}</h2>
          <p>
            {register
              ? "A smarter way to protect yourself online."
              : "A clearer answer is just a scan away."}
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (register && !name.trim()) {
                setValidationError("Please enter your full name.");
                return;
              }
              if (register && password !== confirmation) {
                setValidationError("Passwords do not match. Please re-enter your password.");
                return;
              }
              setValidationError("");
              mutation.mutate();
            }}
          >
            {register && (
              <div className="form-field">
                <label htmlFor="name">Full name</label>
                <input
                  id="name"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => {
                    clearErrors();
                    setName(e.target.value);
                  }}
                  aria-describedby="auth-help"
                  aria-invalid={activeError ? true : undefined}
                  placeholder="Your name"
                />
              </div>
            )}
            <div className="form-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  clearErrors();
                  setEmail(e.target.value);
                }}
                aria-describedby="auth-help"
                aria-invalid={activeError ? true : undefined}
                placeholder="you@example.com"
              />
            </div>
            <div className="form-field">
              <label htmlFor="password">Password</label>
              <div className="password-input">
                <input
                  id="password"
                  type={show ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete={register ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => {
                    clearErrors();
                    setPassword(e.target.value);
                  }}
                  aria-describedby="auth-help"
                  aria-invalid={activeError ? true : undefined}
                  placeholder="At least 8 characters"
                />
                <button
                  type="button"
                  aria-label={show ? "Hide password" : "Show password"}
                  onClick={() => setShow(!show)}
                >
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            {register && (
              <div className="form-field">
                <label htmlFor="confirmation">Confirm password</label>
                <input
                  id="confirmation"
                  type="password"
                  required
                  minLength={8}
                  value={confirmation}
                  onChange={(e) => {
                    clearErrors();
                    setConfirmation(e.target.value);
                  }}
                  autoComplete="new-password"
                  aria-describedby="auth-help"
                  aria-invalid={activeError ? true : undefined}
                  placeholder="Re-enter your password"
                />
              </div>
            )}
            <p
              id="auth-help"
              role={activeError ? "alert" : undefined}
              className={activeError ? "form-error" : "tiny-note"}
            >
              {activeError || "Your password must be at least 8 characters."}
            </p>
            <button
              type="submit"
              className="primary-button"
              disabled={!hydrated || mutation.isPending}
            >
              {mutation.isPending ? "Please wait…" : register ? "Create account" : "Sign in"}
              <ArrowRight size={17} />
            </button>
          </form>
          {isMockMode && (
            <div className="demo-login">
              <span>
                <Sparkles size={14} />
                EXPLORE THE PREVIEW
              </span>
              <p>No account needed. All data is illustrative and resets when you reload.</p>
              <button
                type="button"
                className="secondary-button"
                disabled={!hydrated}
                onClick={async () => {
                  try {
                    const data = await authApi.login("alex@scamshield.ai", "ScamShield123!");
                    await setSession(data.token, data.user);
                    await navigate({ to: "/scanner" });
                  } catch (error) {
                    toast.error(errorMessage(error));
                  }
                }}
              >
                Enter demo workspace
                <ArrowUpRight size={15} />
              </button>
              <details>
                <summary>Demo sign-in credentials</summary>
                <code>
                  alex@scamshield.ai
                  <br />
                  ScamShield123!
                </code>
              </details>
            </div>
          )}
          <div className="auth-privacy">
            <ShieldCheck size={14} />
            Your information. Your control.
          </div>
        </section>
      </main>
      <footer className="auth-footer">© 2026 ScamShield AI · CSE4104 Project</footer>
    </div>
  );
}
