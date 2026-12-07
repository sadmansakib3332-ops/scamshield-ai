import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import type { ScanResult } from "../api/types";
import { AdminReportQueue } from "../components/admin/AdminReportQueue";
import { ScanComposer } from "../components/scanner/ScanComposer";
import { VerdictBanner } from "../components/scanner/VerdictBanner";
function renderWithRouter(ui: ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const rootRoute = createRootRoute({
    component: () => <>{ui}</>,
  });
  const reportRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/report",
    component: () => <div>Report page</div>,
  });
  const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    component: () => null,
  });
  const routeTree = rootRoute.addChildren([indexRoute, reportRoute]);
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}
describe("ScamShield UI security & component rules", () => {
  it("renders extracted URLs strictly as code without clickable anchors and displays redacted PII tokens", async () => {
    const result: ScanResult = {
      id: 42,
      input_type: "mixed",
      sanitized_content:
        "বিকাশ পিন দিন OTP is [REDACTED_OTP] Call [REDACTED_PHONE] https://bkash-verify.support",
      extracted_urls: ["https://bkash-verify.support"],
      detected_language: "bn",
      risk_level: "high",
      confidence_score: 98,
      scam_category: "mobile_financial_fraud",
      explanation: "এই বার্তাটি প্রতারণামূলক।",
      red_flags: ["OTP চাওয়া হচ্ছে"],
      recommended_actions: ["লিংকে ক্লিক করবেন না"],
      detection_sources: ["Threat feeds", "Groq AI"],
      deterministic_override: true,
      prompt_injection_flagged: true,
      ai_degraded: true,
      cached: false,
      expires_at: new Date(Date.now() + 7 * 86400000).toISOString(),
      created_at: new Date().toISOString(),
    };
    const { container } = renderWithRouter(<VerdictBanner result={result} />);
    await waitFor(() => {
      expect(screen.getByText("HIGH RISK")).toBeInTheDocument();
    });
    expect(screen.getByText("Verified Blocklist")).toBeInTheDocument();
    expect(screen.getByText("PII Masked")).toBeInTheDocument();
    expect(screen.getByText("Mobile Financial Fraud")).toBeInTheDocument();
    expect(screen.getByText("[REDACTED_OTP]")).toHaveClass("pii-token");
    expect(screen.getByText("[REDACTED_PHONE]")).toHaveClass("pii-token");
    expect(screen.getByText("এই বার্তাটি প্রতারণামূলক।")).toHaveAttribute("lang", "bn");
    expect(
      screen.getByText("AI is unavailable. This verdict uses threat feeds and heuristics only."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Potential instruction manipulation was detected and ignored."),
    ).toBeInTheDocument();
    const urlChips = container.querySelectorAll(".url-chip code");
    expect(urlChips).toHaveLength(1);
    expect(urlChips[0]?.textContent).toBe("https://bkash-verify.support");
    expect(urlChips[0]?.closest("a")).toBeNull();
    const anchors = Array.from(container.querySelectorAll("a"));
    expect(anchors.every((a) => !a.getAttribute("href")?.includes("bkash-verify.support"))).toBe(
      true,
    );
  });
  it("tracks severity and notes independently per report in AdminReportQueue", async () => {
    localStorage.removeItem("scamshield_token");
    const { container } = renderWithRouter(<AdminReportQueue />);
    const selects = await screen.findAllByRole("combobox");
    expect(selects.length).toBeGreaterThanOrEqual(2);
    fireEvent.change(selects[0]!, { target: { value: "medium" } });
    expect((selects[0] as HTMLSelectElement).value).toBe("medium");
    expect((selects[1] as HTMLSelectElement).value).toBe("high");
    const urlNodes = container.querySelectorAll(".url-chip code");
    expect(urlNodes.length).toBeGreaterThan(0);
    expect(Array.from(urlNodes).every((node) => node.closest("a") === null)).toBe(true);
  });
  it("disables scanning when input is empty and loads sample chips", () => {
    const setContent = vi.fn();
    const setInputType = vi.fn();
    const onScan = vi.fn();
    render(
      <ScanComposer
        content=""
        setContent={setContent}
        inputType="auto"
        setInputType={setInputType}
        loading={false}
        onScan={onScan}
      />,
    );
    expect(screen.getByRole("button", { name: /Analyze for Scams/i })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: /Bengali bKash Scam/i }));
    expect(setContent).toHaveBeenCalledWith(expect.stringContaining("বিকাশ"));
    fireEvent.click(screen.getByRole("button", { name: /English Delivery Scam/i }));
    expect(setContent).toHaveBeenCalledWith(expect.stringContaining("delivery-update.support"));
  });
});
