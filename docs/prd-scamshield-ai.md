# Product Requirements Document (PRD): ScamShield AI

- **Feature / Product:** ScamShield AI — Full-Stack Multilingual Scam & Fraud Detection Platform
- **Users:** Authenticated General Users (`role: user`) and System Moderators (`role: admin`)
- **Stack:** React 18 + TypeScript + Vite + Tailwind CSS (Frontend), Laravel 11/12 + PHP 8.3 + Laravel Sanctum (Backend), MySQL 8.0 (Database), Groq API (`llama-prompt-guard-2-86m` + `openai/gpt-oss-120b`), Google Safe Browsing API v5, PhishTank/OpenPhish Feeds, Render Hosting
- **Academic & Timeline Context:** Course CSE4104 (Section 7G, Team Phoenix `CSE4104-7G-T09`) — 1-Month (4-Week) Delivery Window

---

## 1. Problem Statement & Success Metrics

### Problem Statement
Everyday internet users receive suspicious links, SMS messages, and emails across multiple languages (including English, Bengali, and Banglish) involving fake mobile financial service (MFS) alerts, parcel/customs notices, job scams, and phishing domains. Existing blocklist tools miss linkless social engineering and zero-hour domains, while raw ML scores fail to explain *why* a message is dangerous or *what* recovery steps to take. Users also risk exposing personal phone numbers, OTPs, and account IDs when pasting messages into third-party checkers.

### Success Metrics
- **Detection Latency:** Median unified scan response time under `2.5s` on cache miss and under `150ms` on MySQL `scan_caches` hit.
- **Deterministic Precision:** `100%` of active verified threat indicators (Safe Browsing v5, PhishTank/OpenPhish, Admin-approved reports) resolve to `High` risk regardless of LLM text tone.
- **Multilingual Alignment:** `>= 95%` of AI explanations and safety recommendations match the primary language of the submitted input.
- **Privacy Compliance:** `0` unmasked phone numbers, OTP codes, or account tokens stored in MySQL `scans` or forwarded to Groq API; `100%` of scan records purged automatically after `7 days`.
- **Rate-Limit Resilience:** Zero unhandled `429` failures under normal team/demo load via SHA-256 payload caching and model fallback (`gpt-oss-120b` -> `gpt-oss-20b`).

---

## 2. User Stories & Acceptance Criteria

### US-01: User Authentication & Role Access
- **Story:** As a visitor, I want to register and log in securely so I can scan suspicious content, manage my history, and submit scam reports.
- **Acceptance Criteria:**
  - Unauthenticated requests to `/api/v1/scans*`, `/api/v1/reports*`, and `/api/v1/admin/*` return `401 Unauthorized`.
  - Registration validates unique email and minimum 8-character password, issuing a Laravel Sanctum Bearer token.
  - Suspended accounts (`is_active = false`) cannot log in or call protected endpoints (`403 Forbidden`).

### US-02: Unified Multilingual Scam Text, Email & URL Scanner
- **Story:** As an authenticated user, I want to paste a suspicious URL, SMS/chat message, or email in any language and get a unified `Low`, `Medium`, or `High` risk verdict with red flags and next steps in my input's language.
- **Acceptance Criteria:**
  - Accepts `url`, `text`, `email`, or `mixed` (text containing embedded URLs).
  - Automatically extracts all embedded URLs from text/email payloads and evaluates both the message body and every extracted URL in one scan.
  - Masks sensitive PII (`[REDACTED_PHONE]`, `[REDACTED_OTP]`, `[REDACTED_EMAIL]`, `[REDACTED_ACCOUNT]`) before saving to MySQL or calling Groq.
  - Screens input via `llama-prompt-guard-2-86m` before running `openai/gpt-oss-120b` structured JSON evaluation.
  - Deterministic `High` hits from Safe Browsing v5, PhishTank/OpenPhish, or `threat_indicators` strictly override `Low`/`Medium` LLM verdicts (`deterministic_override = true`).
  - AI `explanation`, `red_flags`, and `recommended_actions` respond in the detected input language.

### US-03: Scan History with Manual & 7-Day Automatic Deletion
- **Story:** As a user, I want to review my past scans, delete individual or all entries anytime, and trust that records auto-delete after 7 days.
- **Acceptance Criteria:**
  - `GET /api/v1/scans` returns only the authenticated user's non-expired scans (`expires_at > now()`).
  - Users can delete a single scan (`DELETE /api/v1/scans/{id}`) or clear all scans (`DELETE /api/v1/scans`).
  - A scheduled Laravel command (`scans:prune-expired`) runs hourly on Render Cron to permanently delete rows where `expires_at <= now()`.

### US-04: Crowdsourced Scam Reporting
- **Story:** As a user, I want to report a scam URL or message so admins can verify it and protect other users.
- **Acceptance Criteria:**
  - `POST /api/v1/reports` sanitizes PII, computes `indicator_hash` if a URL is present, and saves the report with `status = 'pending'`.
  - Pending reports do **not** alter global scan verdicts until approved by an Admin.
  - Users can view the status (`pending`, `approved`, `rejected`) of their own submitted reports.

### US-05: Admin Moderation & Analytics Dashboard
- **Story:** As an admin, I want to approve/reject user scam reports, manage users, monitor scan analytics, and verify threat-feed sync health.
- **Acceptance Criteria:**
  - Non-admin users receive `403 Forbidden` on `/api/v1/admin/*`.
  - Approving a report (`PATCH /api/v1/admin/reports/{id}`) updates status to `approved` and upserts the extracted URL/domain into `threat_indicators` (`source = 'community_approved'`).
  - Admin dashboard displays total scans, `Low`/`Medium`/`High` distribution, 7-day daily scan volume, pending report count, user active/suspended controls, and manual threat-feed sync trigger.

---

## 3. Scope

### Ships in v1 (All 9 Modules Included)
1. Authentication & role-based authorization (`user` / `admin`) via Laravel Sanctum Bearer tokens.
2. AI scam text detector (any language, output matched to input language).
3. URL scanner (lexical heuristics + Google Safe Browsing v5 + PhishTank/OpenPhish + Groq AI).
4. Unified risk assessment (`Low` / `Medium` / `High` + `0–100` confidence score + deterministic override).
5. Plain-language AI explanation + red-flag breakdown.
6. User scan history with PII redaction, manual delete, and 7-day automatic deletion.
7. Crowdsourced scam reporting workflow.
8. Actionable safety recommendations tailored to the scam category and input language.
9. Admin dashboard (report moderation, user management, analytics, threat-feed sync).

### Out of Scope for v1
- Image/screenshot OCR upload scanning.
- Browser extension or mobile native apps.
- Paid billing, subscriptions, or multi-tenant organization workspaces.
- Direct server-side HTTP fetching/crawling of untrusted user URLs (prohibited to prevent SSRF).

---

## 4. Data Model Changes

- `users`: `id`, `name`, `email` (unique), `password`, `role` (`enum: user, admin`), `is_active` (`boolean`), `timestamps`.
- `personal_access_tokens`: Sanctum token table for cross-origin Render SPA authentication.
- `scans`: `id`, `user_id` (FK), `input_type` (`enum: url, text, email, mixed`), `sanitized_content` (`text`), `extracted_urls` (`json`), `detected_language` (`varchar(32)`), `risk_level` (`enum: low, medium, high`), `confidence_score` (`tinyint unsigned`), `scam_category` (`varchar(64)`), `explanation` (`text`), `red_flags` (`json`), `recommended_actions` (`json`), `detection_sources` (`json`), `deterministic_override` (`boolean`), `prompt_injection_flagged` (`boolean`), `expires_at` (`timestamp`, indexed), `timestamps`.
- `scan_caches`: `id`, `payload_hash` (`char(64)`, unique), `input_type`, `detected_language`, `verdict_payload` (`json`), `expires_at` (`timestamp`, indexed), `timestamps`.
- `threat_indicators`: `id`, `indicator_type` (`enum: url, domain`), `raw_value` (`text`), `indicator_hash` (`char(64)`, unique), `source` (`enum: phishtank, openphish, google_safe_browsing, community_approved, admin_manual`), `severity` (`enum: medium, high`), `is_active` (`boolean`), `last_seen_at` (`timestamp`), `timestamps`.
- `scam_reports`: `id`, `user_id` (FK), `scan_id` (nullable FK), `report_type` (`enum: url, message, email`), `sanitized_payload` (`text`), `extracted_url` (`text`, nullable), `indicator_hash` (`char(64)`, nullable, indexed), `user_notes` (`text`, nullable), `status` (`enum: pending, approved, rejected`), `reviewed_by` (nullable FK), `reviewed_at` (`timestamp`, nullable), `admin_notes` (`text`, nullable), `timestamps`.

---

## 5. Edge Cases & Failure States

- **Groq Rate Limit (`429`) or Timeout:** Retry once with exponential backoff (`500ms`), fallback from `openai/gpt-oss-120b` to `openai/gpt-oss-20b`; if still unavailable, return a degraded deterministic-only verdict (`detection_sources: ["heuristics_fallback"]`) with HTTP `200` and a clear warning flag rather than crashing.
- **Prompt Injection Inside Scam Text:** If `llama-prompt-guard-2-86m` scores injection probability `>= 0.85`, set `prompt_injection_flagged = true`, elevate minimum risk to `Medium` (or `High` if URL/heuristics trigger), and strip instructional authority from user input.
- **Google Safe Browsing or PhishTank Feed Outage:** Log warning, skip failing external lookup gracefully, and continue evaluation using cached `threat_indicators` + lexical heuristics + Groq.
- **Mixed / Code-Switched Input (e.g., Banglish):** Instruct Groq to reply in the user's dominant script/register (Bengali script if input is Bengali, natural English/Banglish if Latin script).
- **Oversized Email Paste:** Truncate `sanitized_content` at `4,000` characters after URL extraction and PII masking so Groq token limits (`8,000 TPM` free tier) are never exceeded.

---

## 6. Open Questions

- All core product and architectural questions were resolved during Discovery Mode. Confirm only at deployment time whether Render managed MySQL or an external MySQL 8.0 provider (e.g., Aiven/TiDB/Railway) will supply `DB_*` credentials.
