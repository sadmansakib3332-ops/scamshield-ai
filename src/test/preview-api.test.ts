import axios from "axios";
import { describe, expect, it } from "vitest";
import { mockAdapter } from "../api/mockAdapter";
import type { Envelope, User, ScanResult, ScanPage, ScamReport } from "../api/types";
const api = axios.create({
  adapter: mockAdapter,
  headers: { Authorization: "Bearer preview-admin-session" },
});
describe("Preview API rules", () => {
  it("rejects empty and oversized scan payloads", async () => {
    await expect(api.post("/scans", { content: "", input_type: "auto" })).rejects.toMatchObject({
      response: { status: 422 },
    });
    await expect(
      api.post("/scans", { content: "x".repeat(10001), input_type: "text" }),
    ).rejects.toMatchObject({ response: { status: 422 } });
  });
  it("requires authorization", async () => {
    await expect(
      api.get("/scans", { headers: { Authorization: "Bearer invalid" } }),
    ).rejects.toMatchObject({ response: { status: 401 } });
  });
  it("creates user accounts without administrator access and isolates their scans", async () => {
    const registered = await api.post<Envelope<{ token: string; user: User }>>("/auth/register", {
      name: "Test Reader",
      email: "reader@example.test",
      password: "TestPassword123",
      password_confirmation: "TestPassword123",
    });
    expect(registered.data.data.user.role).toBe("user");
    const userApi = axios.create({
      adapter: mockAdapter,
      headers: { Authorization: `Bearer ${registered.data.data.token}` },
    });
    await expect(userApi.get("/admin/analytics")).rejects.toMatchObject({
      response: { status: 403 },
    });
    expect((await userApi.get<ScanPage>("/scans")).data.data).toHaveLength(0);
    const own = await userApi.post<Envelope<ScanResult>>("/scans", {
      content: "Our meeting is at noon.",
      input_type: "text",
    });
    expect((await userApi.get<ScanPage>("/scans")).data.data.map((s) => s.id)).toEqual([
      own.data.data.id,
    ]);
    await userApi.delete("/scans/103");
    expect((await api.get<ScanPage>("/scans")).data.data.some((s) => s.id === 103)).toBe(true);
  });
  it("redacts reports before they appear in moderation", async () => {
    const report = await api.post<Envelope<ScamReport>>("/reports", {
      report_type: "message",
      payload: "OTP is 123456. Call 01712345678",
      user_notes: "Reach me at private@example.com",
    });
    expect(report.data.data.payload).toContain("[REDACTED_OTP]");
    expect(report.data.data.payload).toContain("[REDACTED_PHONE]");
    expect(report.data.data.user_notes).toContain("[REDACTED_EMAIL]");
  });
  it("approves a report and blocks its domain in subsequent scans", async () => {
    const report = await api.post<Envelope<ScamReport>>("/reports", {
      report_type: "url",
      payload: "https://new-preview-threat.test",
    });
    await api.patch(`/admin/reports/${report.data.data.id}`, {
      action: "approve",
      severity: "high",
    });
    const scan = await api.post<Envelope<ScanResult>>("/scans", {
      content: "https://new-preview-threat.test",
      input_type: "url",
    });
    expect(scan.data.data.deterministic_override).toBe(true);
    expect(scan.data.data.risk_level).toBe("high");
  });
  it("does not let an admin remove their own access", async () => {
    await expect(api.patch("/admin/users/1", { role: "user" })).rejects.toMatchObject({
      response: { status: 422 },
    });
  });
});
