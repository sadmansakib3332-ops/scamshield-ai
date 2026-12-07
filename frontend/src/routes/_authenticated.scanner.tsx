import { createFileRoute } from "@tanstack/react-router";
import { ScannerWorkspace } from "../components/scanner/ScannerWorkspace";
export const Route = createFileRoute("/_authenticated/scanner")({
  validateSearch: (s: Record<string, unknown>): { notice?: string } =>
    typeof s["notice"] === "string" ? { notice: s["notice"] } : {},
  head: () => ({
    meta: [
      { title: "Scanner · ScamShield AI" },
      {
        name: "description",
        content: "Check suspicious links, messages, and emails in English and Bengali.",
      },
      { property: "og:title", content: "ScamShield AI Scanner" },
      { property: "og:description", content: "A little doubt. A lot of protection." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Scanner,
});
function Scanner() {
  const { notice } = Route.useSearch();
  return <ScannerWorkspace notice={notice ?? ""} />;
}
