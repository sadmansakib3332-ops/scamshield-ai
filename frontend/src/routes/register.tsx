import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "../components/layout/AuthForm";
export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create account · ScamShield AI" },
      { name: "description", content: "Create your ScamShield AI account." },
      { property: "og:title", content: "Join ScamShield AI" },
      { property: "og:description", content: "A safer digital journey starts here." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <AuthForm register />,
});
