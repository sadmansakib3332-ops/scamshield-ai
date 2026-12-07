export type RiskLevel = "low" | "medium" | "high";
export type InputType = "auto" | "url" | "text" | "email";
export interface User {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
  is_active: boolean;
}
export type AdminUser = User;
export interface ScanResult {
  id: number;
  input_type: InputType | "mixed";
  sanitized_content: string;
  extracted_urls: string[];
  detected_language: string;
  risk_level: RiskLevel;
  confidence_score: number;
  scam_category: string;
  explanation: string;
  red_flags: string[];
  recommended_actions: string[];
  detection_sources: string[];
  deterministic_override: boolean;
  prompt_injection_flagged: boolean;
  ai_degraded: boolean;
  cached: boolean;
  expires_at: string;
  created_at: string;
}
export interface ScamReport {
  id: number;
  report_type: "url" | "message" | "email";
  payload: string;
  user_notes: string;
  scan_id: number | null;
  status: "pending" | "approved" | "rejected";
  reporter_email: string;
  created_at: string;
}
export interface Analytics {
  total_scans: number;
  risk_breakdown: Record<RiskLevel, number>;
  daily_trend: { day: string; low: number; medium: number; high: number }[];
  top_categories: { name: string; count: number }[];
  pending_reports: number;
  active_threat_indicators: number;
  last_feed_sync_at: string;
}
export interface Envelope<T> {
  data: T;
}
export interface ScanPage extends Envelope<ScanResult[]> {
  meta: { current_page: number; last_page: number; total: number };
}
export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}
export interface ReportInput {
  report_type: ScamReport["report_type"];
  payload: string;
  user_notes?: string;
  scan_id?: number;
}
