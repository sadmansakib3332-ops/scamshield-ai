import { createFileRoute } from "@tanstack/react-router";
import { LandingPage } from "../components/layout/LandingPage";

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
  component: LandingPage,
});
