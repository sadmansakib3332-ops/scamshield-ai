# Functional & Technical Specification: ScamShield AI

- **Feature:** End-to-End Scam Detection, History, Reporting, and Admin Moderation System
- **Context:** Used by authenticated end-users (`role: user`) and administrators (`role: admin`) in CSE4104 Project ScamShield AI. Built now as the single source of truth prior to frontend (Lovable) and backend (Antigravity/VSCode) implementation.

---

## 1. Behavior Specification (Given / When / Then)

### 1.1 Authentication & Access Control
- **Happy Path (Register & Login):**
  - *Given* an unauthenticated visitor submits valid `name`, `email`, and `password` (`min:8`) to `POST /api/v1/auth/register`,
  - *When* the email does not already exist in `users`,
  - *Then* the system creates a user with `role = 'user'`, `is_active = true`, and returns `201 Created` with a Sanctum Bearer token and user profile.
- **Edge Case (Suspended Account):**
  - *Given* a user account has `is_active = false`,
  - *When* they submit valid credentials to `POST /api/v1/auth/login` or call any authenticated endpoint with an existing token,
  - *Then* the API revokes active tokens and returns `403 Forbidden` with `"Account is suspended."`.
- **Failure State (Unauthenticated Scan Attempt):**
  - *Given* a request to `POST /api/v1/scans` lacks a valid `Authorization: Bearer <token>` header,
  - *When* the request hits the API,
  - *Then* Laravel returns `401 Unauthorized` and the React app redirects to `/login`.

### 1.2 Unified Scam Scan (Text, URL, Email, or Mixed)
- **Happy Path (Clean Input):**
  - *Given* an authenticated user submits `content` (e.g., `"Your parcel is held at customs. Pay 150 BDT at http://bdpost-fee.xyz/pay"`) and optional `input_type`,
  - *When* `POST /api/v1/scans` executes,
  - *Then* Laravel masks PII (`[REDACTED_PHONE]`, `[REDACTED_OTP]`, etc.), extracts `["http://bdpost-fee.xyz/pay"]`, checks `scan_caches`, queries `threat_indicators` + Google Safe Browsing v5 + lexical heuristics, screens via `llama-prompt-guard-2-86m`, evaluates via `openai/gpt-oss-120b` in the input's language, saves a `scans` record with `expires_at = now() + 7 days`, and returns `201 Created` with the structured verdict.
- **Edge Case (Multilingual Input — Bengali / Banglish / Other):**
  - *Given* a user submits a Bengali SMS (`"আপনার বিকাশ অ্যাকাউন্ট বন্ধ হয়ে যাবে, পিন দিন..."`),
  - *When* Groq analyzes the masked payload,
  - *Then* `detected_language` is recorded as `"bn"` and `explanation`, `red_flags`, and `recommended_actions` are returned in Bengali.
- **Edge Case (Deterministic Override Conflict):**
  - *Given* an email body appears polite (`Low` LLM text signal) *When* an embedded URL matches an active `High` record in `threat_indicators` or Google Safe Browsing v5,
  - *Then* the final `risk_level` is forced to `"high"`, `confidence_score >= 95`, and `deterministic_override = true`.
- **Edge Case (Cache Hit):**
  - *Given* an identical normalized payload hash exists in `scan_caches` with `expires_at > now()`,
  - *When* a user scans that payload,
  - *Then* Laravel skips external Groq/Safe Browsing API calls, creates a user-scoped `scans` row with a fresh 7-day `expires_at`, and returns the cached verdict (`cached: true`).
- **Failure State (Validation Error):**
  - *Given* `content` is empty or exceeds `10,000` raw characters,
  - *When* `POST /api/v1/scans` is called,
  - *Then* Laravel returns `422 Unprocessable Entity` with field-level validation messages.
- **Failure State (Groq API Timeout / 429):**
  - *Given* both `openai/gpt-oss-120b` and fallback `openai/gpt-oss-20b` fail or rate-limit,
  - *When* deterministic checks completed,
  - *Then* Laravel returns `200 OK` with a heuristic + threat-feed verdict, `ai_degraded: true`, and a localized notice that AI narrative generation is temporarily busy.

### 1.3 Scan History & 7-Day Auto-Deletion
- **Happy Path (List & Manual Delete):**
  - *Given* an authenticated user calls `GET /api/v1/scans`,
  - *Then* Laravel returns paginated scans belonging strictly to `auth()->id()` where `expires_at > now()`, ordered newest first.
  - *When* the user calls `DELETE /api/v1/scans/{id}` for their own scan,
  - *Then* the row is permanently deleted (`204 No Content`).
- **Edge Case (Automatic 7-Day Expiration):**
  - *Given* a scan's `expires_at` timestamp has passed (`<= now()`),
  - *When* the user lists history before the hourly cron runs,
  - *Then* the query scope excludes it immediately; when `php artisan scans:prune-expired` runs, the row is physically purged from MySQL.
- **Failure State (IDOR Attempt):**
  - *Given* User A calls `GET` or `DELETE` on `/api/v1/scans/{scan_of_user_B}`,
  - *Then* `ScanPolicy` denies access and returns `403 Forbidden`.

### 1.4 Crowdsourced Scam Reporting & Admin Moderation
- **Happy Path (Submit & Approve):**
  - *Given* an authenticated user submits `POST /api/v1/reports` with a suspicious URL/message,
  - *Then* the report is stored with `status = 'pending'` and masked PII (`201 Created`).
  - *When* an Admin sends `PATCH /api/v1/admin/reports/{id}` with `{ "action": "approve", "severity": "high" }`,
  - *Then* `scam_reports.status` becomes `'approved'` and the canonical URL/domain SHA-256 hash is upserted into `threat_indicators` (`is_active = true`).
- **Failure State (Duplicate Active Indicator):**
  - *Given* the reported URL hash already exists in `threat_indicators`,
  - *When* approved,
  - *Then* `threat_indicators.last_seen_at` and `severity` are updated cleanly via `updateOrCreate` without duplicate key errors.

---

## 2. API Contracts (`/api/v1`)

### Authentication
- `POST /api/v1/auth/register`
  - **Input:** `{ "name": "string", "email": "string", "password": "string", "password_confirmation": "string" }`
  - **201 Output:** `{ "data": { "token": "string", "user": { "id": 1, "name": "...", "email": "...", "role": "user" } } }`
- `POST /api/v1/auth/login`
  - **Input:** `{ "email": "string", "password": "string" }`
  - **200 Output:** `{ "data": { "token": "string", "user": { "id": 1, "name": "...", "email": "...", "role": "user|admin" } } }`
  - **401 Error:** `{ "message": "Invalid credentials." }`
- `POST /api/v1/auth/logout` -> `204 No Content`
- `GET /api/v1/auth/me` -> `200 OK` `{ "data": { "id": 1, "name": "...", "email": "...", "role": "user|admin", "is_active": true } }`

### Scanner & History
- `POST /api/v1/scans`
  - **Input:** `{ "content": "string (required, max:10000)", "input_type": "auto|url|text|email (optional, default:auto)" }`
  - **201 Output:**
    ```json
    {
      "data": {
        "id": 42,
        "input_type": "mixed",
        "sanitized_content": "Your parcel is held... http://bdpost-fee.xyz/pay",
        "extracted_urls": ["http://bdpost-fee.xyz/pay"],
        "detected_language": "en",
        "risk_level": "high",
        "confidence_score": 96,
        "scam_category": "delivery_phishing",
        "explanation": "This message impersonates a postal service and links to a newly registered .xyz domain.",
        "red_flags": ["Urgent payment demand", "Suspicious .xyz lookalike domain"],
        "recommended_actions": ["Do not click the link", "Block the sender"],
        "detection_sources": ["lexical_heuristics", "groq_ai"],
        "deterministic_override": false,
        "prompt_injection_flagged": false,
        "ai_degraded": false,
        "cached": false,
        "expires_at": "2026-12-14T12:24:00Z",
        "created_at": "2026-12-07T12:24:00Z"
      }
    }
    ```
  - **422 Error:** `{ "message": "The content field is required.", "errors": { "content": ["..."] } }`
  - **429 Error:** `{ "message": "Too many scan requests. Please wait before scanning again." }`
- `GET /api/v1/scans?page=1&risk_level=high&search=...` -> `200 OK` `{ "data": [...], "meta": { "current_page": 1, "last_page": 3, "total": 25 } }`
- `GET /api/v1/scans/{id}` -> `200 OK` `{ "data": { ... } }` | `403` | `404`
- `DELETE /api/v1/scans/{id}` -> `204 No Content` | `403` | `404`
- `DELETE /api/v1/scans` -> `204 No Content`

### Scam Reporting
- `POST /api/v1/reports`
  - **Input:** `{ "report_type": "url|message|email", "payload": "string (required, max:10000)", "user_notes": "string (optional, max:1000)", "scan_id": "int (optional)" }`
  - **201 Output:** `{ "data": { "id": 10, "report_type": "url", "status": "pending", "created_at": "..." } }`
- `GET /api/v1/reports` -> `200 OK` `{ "data": [...] }`

### Admin Dashboard (`role: admin` required)
- `GET /api/v1/admin/analytics` -> `200 OK` `{ "data": { "total_scans": 412, "risk_breakdown": { "low": 180, "medium": 92, "high": 140 }, "daily_trend": [...], "top_categories": [...], "pending_reports": 6, "active_threat_indicators": 18420, "last_feed_sync_at": "..." } }`
- `GET /api/v1/admin/reports?status=pending` -> `200 OK` `{ "data": [...] }`
- `PATCH /api/v1/admin/reports/{id}` -> Input `{ "action": "approve|reject", "severity": "medium|high", "admin_notes": "..." }` -> `200 OK`
- `GET /api/v1/admin/users?search=...` -> `200 OK` `{ "data": [...] }`
- `PATCH /api/v1/admin/users/{id}` -> Input `{ "is_active": true|false, "role": "user|admin" }` -> `200 OK`
- `POST /api/v1/admin/threat-feeds/sync` -> `200 OK` `{ "data": { "synced_count": 320, "synced_at": "..." } }`

---

## 3. Data Schema & Migrations

1. `0001_01_01_000000_create_users_table.php` (includes `role` enum `user|admin`, `is_active` boolean).
2. `2026_12_07_000001_create_personal_access_tokens_table.php` (Sanctum).
3. `2026_12_07_000002_create_scans_table.php` (indexes on `(user_id, created_at)` and `(expires_at)`).
4. `2026_12_07_000003_create_scan_caches_table.php` (unique index on `payload_hash` `CHAR(64)`, index on `expires_at`).
5. `2026_12_07_000004_create_threat_indicators_table.php` (unique index on `indicator_hash` `CHAR(64)`, index on `(is_active, source)`).
6. `2026_12_07_000005_create_scam_reports_table.php` (indexes on `status`, `user_id`, `indicator_hash`).

---

## 4. UI States

- **Loading:** Skeleton cards for Scan History & Admin Analytics; animated multi-stage progress indicator (`Masking PII -> Checking Threat Feeds -> AI Analysis`) while `POST /api/v1/scans` runs.
- **Empty:** Actionable zero-state illustrations on Scan History (*"No active scans — records auto-delete after 7 days"*) and Admin Pending Queue (*"All user scam reports reviewed"*).
- **Error:** Inline field validation banners (`422`), rate-limit cooldown banner (`429`), degraded-AI warning badge (`ai_degraded: true`), and toast alerts on network errors.
- **Success:** High-contrast Verdict Card (`Low` green, `Medium` amber, `High` crimson), PII-redaction badge, extracted URL chips, red-flag bullets, safety action checklist, and one-click "Report This Scam" button.

---

## 5. Non-Goals

- Public unauthenticated scanning (explicitly excluded per Discovery requirement #1).
- OCR image/screenshot text extraction.
- Real-time WebSocket streaming of tokens.
- Server-side headless browser rendering of suspicious URLs.

---

## 6. Acceptance Checklist

- [ ] Visitor cannot access `/scanner`, `/history`, `/report`, or `/admin` without logging in.
- [ ] Submitting text + embedded URL runs unified detection and lists extracted URLs in the verdict.
- [ ] Submitting Bengali or Banglish scam text returns explanation and safety steps in the matching language.
- [ ] Pasting a phone number or 6-digit OTP masks it to `[REDACTED_PHONE]` / `[REDACTED_OTP]` in DB and response.
- [ ] Scanning a URL present in `threat_indicators` forces `risk_level = "high"` and `deterministic_override = true`.
- [ ] User can delete a single scan or clear all scans; scans older than 7 days are hidden immediately and deleted by `scans:prune-expired`.
- [ ] Submitting a scam report creates a `pending` record; Admin approval inserts it into `threat_indicators`.
- [ ] Admin dashboard renders risk distribution, daily scan chart, user status toggles, and manual feed sync.
