import axios from "axios";
import { describe, expect, it, vi } from "vitest";
import { client } from "../api/client";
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
  it("requires authorization and prevents cross-user IDOR on GET /scans/:id", async () => {
    await expect(
      api.get("/scans", { headers: { Authorization: "Bearer invalid" } }),
    ).rejects.toMatchObject({ response: { status: 401 } });
    const own = await api.get<Envelope<ScanResult>>("/scans/103");
    expect(own.data.data.id).toBe(103);
    await expect(api.get("/scans/999999")).rejects.toMatchObject({
      response: { status: 404 },
    });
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
    await expect(userApi.get("/scans/103")).rejects.toMatchObject({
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
    const approved = await api.get<Envelope<ScamReport[]>>("/admin/reports", {
      params: { status: "approved" },
    });
    expect(approved.data.data.some((r) => r.id === report.data.data.id)).toBe(true);
  });
  it("does not let an admin remove their own access", async () => {
    await expect(api.patch("/admin/users/1", { role: "user" })).rejects.toMatchObject({
      response: { status: 422 },
    });
  });
  it("does not fire sign-out redirect on /auth/login 401 but clears session on protected 401", async () => {
    const listener = vi.fn();
    window.addEventListener("scamshield-signed-out", listener);
    localStorage.setItem("scamshield_token", "preview-admin-session");
    await expect(
      client.post("/auth/login", { email: "alex@scamshield.ai", password: "wrong-password" }),
    ).rejects.toMatchObject({ response: { status: 401 } });
    expect(listener).not.toHaveBeenCalled();
    expect(localStorage.getItem("scamshield_token")).toBe("preview-admin-session");

    await expect(
      client.get("/scans", { headers: { Authorization: "Bearer invalid-token" } }),
    ).rejects.toMatchObject({ response: { status: 401 } });
    expect(listener).toHaveBeenCalledTimes(1);
    window.removeEventListener("scamshield-signed-out", listener);
    localStorage.removeItem("scamshield_token");
  });
});
