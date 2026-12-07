import { createFileRoute, useNavigate, useHydrated } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { Brand } from "../components/layout/AppShell";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ScamShield AI · Your personal scam defense" },
      { name: "description", content: "Privacy-first scam detection in English and Bengali." },
      { property: "og:title", content: "ScamShield AI" },
      { property: "og:description", content: "Your personal scam defense." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Home,
});
function Home() {
  const { user, authReady } = useAuth();
  const navigate = useNavigate();
  const hydrated = useHydrated();
  useEffect(() => {
    if (hydrated && authReady) {
      void navigate({ to: user ? "/scanner" : "/login", replace: true });
    }
  }, [hydrated, authReady, user, navigate]);
  return (
    <div className="loading-home">
      <Brand />
      <p>Opening your secure workspace…</p>
    </div>
  );
}
