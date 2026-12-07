import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "../components/layout/AuthForm";
export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in · ScamShield AI" },
      { name: "description", content: "Sign in to your privacy-first scam detection workspace." },
      { property: "og:title", content: "Sign in to ScamShield AI" },
      { property: "og:description", content: "Your personal scam defense." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <AuthForm />,
});
