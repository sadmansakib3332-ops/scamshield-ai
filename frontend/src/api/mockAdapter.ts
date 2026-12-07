import { AxiosError, type AxiosAdapter, type AxiosResponse } from "axios";
import type { Analytics, RegisterInput, ReportInput, ScamReport, ScanResult, User } from "./types";
import { extractUrls, previewAnalysis, redactPII, samples } from "../utils/risk";
export const demoUser: User = {
  id: 1,
  name: "Alex Morgan",
  email: "alex@scamshield.ai",
  role: "admin",
  is_active: true,
};
interface State {
  scans: ScanResult[];
  owners: Map<number, number>;
  reports: ScamReport[];
  users: User[];
  passwords: Map<string, string>;
  tokens: Map<string, number>;
  blocklist: string[];
  nextId: number;
  syncAt: string;
}
let state: State | undefined;
function getState(): State {
  if (typeof window === "undefined")
    throw new Error("Preview data is only available in the browser.");
  if (!state) {
    const now = Date.now();
    state = {
      scans: [
        previewAnalysis(samples.english, "text", 103, now - 3600000),
        previewAnalysis(samples.safe, "text", 102, now - 5 * 3600000),
        previewAnalysis(samples.bengali, "text", 101, now - 86400000),
      ],
      owners: new Map([
        [101, 1],
        [102, 1],
        [103, 1],
      ]),
      reports: [
        {
          id: 201,
          report_type: "url",
          payload: "https://account-verification.support/login",
          user_notes: "Received an unexpected account verification message.",
          scan_id: null,
          status: "pending",
          reporter_email: demoUser.email,
          created_at: new Date(now - 3600000).toISOString(),
        },
        {
          id: 202,
          report_type: "message",
          payload: redactPII(samples.bengali),
          user_notes: "Asking for a bKash PIN.",
          scan_id: null,
          status: "pending",
          reporter_email: "samira@example.com",
          created_at: new Date(now - 86400000).toISOString(),
        },
      ],
      users: [
        demoUser,
        {
          id: 2,
          name: "Samira Rahman",
          email: "samira@example.com",
          role: "user",
          is_active: true,
        },
        { id: 3, name: "Daniel Lee", email: "daniel@example.com", role: "user", is_active: false },
      ],
      passwords: new Map([[demoUser.email, "ScamShield123!"]]),
      tokens: new Map([["preview-admin-session", 1]]),
      blocklist: [],
      nextId: 300,
      syncAt: new Date(now - 12 * 60000).toISOString(),
    };
  }
  return state;
}
export const mockAdapter: AxiosAdapter = async (config) => {
  const s = getState();
  const url = config.url ?? "";
  const method = (config.method ?? "get").toLowerCase();
  const body: Record<string, unknown> =
    typeof config.data === "string"
      ? (JSON.parse(config.data) as Record<string, unknown>)
      : ((config.data ?? {}) as Record<string, unknown>);
  const response = <T>(data: T, status = 200): AxiosResponse<T> => ({
    data,
    status,
    statusText: status === 204 ? "No Content" : "OK",
    headers: {},
    config,
  });
  const fail = (message: string, status: number): never => {
    throw new AxiosError(message, String(status), config, undefined, response({ message }, status));
  };
  const bearer = String(config.headers.get("Authorization") ?? "").replace("Bearer ", "");
  const user = s.users.find((u) => u.id === s.tokens.get(bearer));
  if (url === "/auth/login" || url === "/auth/register") {
    const input = body as unknown as RegisterInput;
    if (url.endsWith("register")) {
      if (
        !input.name?.trim() ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email) ||
        input.password.length < 8 ||
        input.password !== input.password_confirmation
      )
        fail("Please enter valid details and matching passwords of at least 8 characters.", 422);
      if (s.users.some((u) => u.email === input.email))
        fail("This email is already registered.", 422);
      s.users.push({
        id: ++s.nextId,
        name: input.name,
        email: input.email,
        role: "user",
        is_active: true,
      });
      s.passwords.set(input.email, input.password);
    }
    const existingAccount = s.users.find((u) => u.email === input.email);
    if (!existingAccount || s.passwords.get(input.email) !== input.password)
      fail("Invalid credentials.", 401);
    if (!existingAccount!.is_active) fail("Account is suspended.", 403);
    const token = `preview-session-${++s.nextId}`;
    s.tokens.set(token, existingAccount!.id);
    return response(
      { data: { token, user: existingAccount } },
      url.endsWith("register") ? 201 : 200,
    );
  }
  if (!user) return fail("Please sign in to continue.", 401);
  if (!user.is_active) return fail("Account is suspended.", 403);
  if (url.startsWith("/admin") && user.role !== "admin")
    fail("Administrator access required.", 403);
  if (url === "/auth/me") return response({ data: user });
  if (url === "/auth/logout") {
    s.tokens.delete(bearer);
    return response(null, 204);
  }
  s.scans = s.scans.filter((scan) => Date.parse(scan.expires_at) > Date.now());
  if (url === "/scans" && method === "post") {
    const content = String(body["content"] ?? "");
    if (!content.trim() || content.length > 10000)
      fail("Enter between 1 and 10,000 characters.", 422);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const scan = previewAnalysis(
      content,
      (body["input_type"] ?? "auto") as "auto" | "url" | "text" | "email",
      ++s.nextId,
      Date.now(),
      s.blocklist,
    );
    s.scans.unshift(scan);
    s.owners.set(scan.id, user.id);
    return response({ data: scan }, 201);
  }
  if (url === "/scans" && method === "get") {
    const params = config.params as
      { search?: string; risk_level?: string; page?: number } | undefined;
    const rows = s.scans.filter(
      (scan) =>
        s.owners.get(scan.id) === user.id &&
        (!params?.risk_level || scan.risk_level === params.risk_level) &&
        scan.sanitized_content.toLowerCase().includes((params?.search ?? "").toLowerCase()),
    );
    const page = Math.max(1, params?.page ?? 1);
    return response({
      data: rows.slice((page - 1) * 8, page * 8),
      meta: {
        current_page: page,
        last_page: Math.max(1, Math.ceil(rows.length / 8)),
        total: rows.length,
      },
    });
  }
  if (url.startsWith("/scans/") && method === "get") {
    const scanId = Number(url.split("/").at(-1));
    const scan = s.scans.find((item) => item.id === scanId);
    if (!scan) fail("Scan not found.", 404);
    if (s.owners.get(scan!.id) !== user.id) fail("Forbidden.", 403);
    return response({ data: scan });
  }
  if (url.startsWith("/scans") && method === "delete") {
    s.scans = s.scans.filter(
      (scan) =>
        s.owners.get(scan.id) !== user.id ||
        (url !== "/scans" && scan.id !== Number(url.split("/").at(-1))),
    );
    return response(null, 204);
  }
  if (url === "/reports" && method === "post") {
    const input = body as unknown as ReportInput;
    if (!input.payload.trim() || input.payload.length > 10000)
      fail("Enter a report of 1 to 10,000 characters.", 422);
    const report: ScamReport = {
      id: ++s.nextId,
      report_type: input.report_type,
      payload: redactPII(input.payload),
      user_notes: redactPII(input.user_notes ?? ""),
      scan_id: input.scan_id ?? null,
      status: "pending",
      reporter_email: user.email,
      created_at: new Date().toISOString(),
    };
    s.reports.unshift(report);
    return response({ data: report }, 201);
  }
  if (url === "/reports")
    return response({ data: s.reports.filter((r) => r.reporter_email === user.email) });
  if (url === "/admin/reports") {
    const status = String(
      (config.params as Record<string, unknown> | undefined)?.["status"] ?? "pending",
    );
    return response({ data: s.reports.filter((r) => r.status === status) });
  }
  if (url.startsWith("/admin/reports/") && method === "patch") {
    const report = s.reports.find((r) => r.id === Number(url.split("/").at(-1)));
    if (!report) fail("Report not found.", 404);
    report!.status = body["action"] === "approve" ? "approved" : "rejected";
    if (report!.status === "approved") {
      const urls = extractUrls(report!.payload);
      if (!urls.length && report!.report_type === "url") {
        const candidate = report!.payload.trim().split(/\s+/)[0];
        if (candidate) urls.push(candidate.startsWith("http") ? candidate : `https://${candidate}`);
      }
      for (const candidateUrl of urls) {
        try {
          s.blocklist.push(new URL(candidateUrl).hostname.toLowerCase().replace(/^www\./, ""));
        } catch {
          /* Invalid domains are not added. */
        }
      }
    }
    return response({ data: report });
  }
  if (url === "/admin/users") {
    const search = String(
      (config.params as Record<string, unknown> | undefined)?.["search"] ?? "",
    ).toLowerCase();
    return response({
      data: s.users.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(search)),
    });
  }
  if (url.startsWith("/admin/users/") && method === "patch") {
    const target = s.users.find((u) => u.id === Number(url.split("/").at(-1)));
    if (!target) fail("User not found.", 404);
    if (target!.id === user.id) fail("You cannot change your own access.", 422);
    if (typeof body["is_active"] === "boolean") target!.is_active = body["is_active"];
    if (body["role"] === "admin" || body["role"] === "user") target!.role = body["role"];
    return response({ data: target });
  }
  if (url === "/admin/threat-feeds/sync") {
    await new Promise((resolve) => setTimeout(resolve, 700));
    s.syncAt = new Date().toISOString();
    return response({ data: { synced_count: 1248, synced_at: s.syncAt } });
  }
  if (url === "/admin/analytics") {
    const analytics: Analytics = {
      total_scans: 1284 + s.scans.length,
      risk_breakdown: { low: 738, medium: 221, high: 325 },
      daily_trend: ["Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon"].map((day, index) => ({
        day,
        low: 36 + index * 7,
        medium: 18 + index * 3,
        high: 22 + index * 5,
      })),
      top_categories: [
        { name: "Delivery phishing", count: 138 },
        { name: "Financial fraud", count: 96 },
        { name: "Credential theft", count: 57 },
        { name: "Investment scams", count: 34 },
      ],
      pending_reports: s.reports.filter((r) => r.status === "pending").length,
      active_threat_indicators: 24836 + s.blocklist.length,
      last_feed_sync_at: s.syncAt,
    };
    return response({ data: analytics });
  }
  return fail("This endpoint is not available.", 404);
};
