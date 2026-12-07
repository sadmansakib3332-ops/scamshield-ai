# Security Audit & Threat Model: ScamShield AI

- **Audit Scope:** Full-stack codebase (`frontend/src`, `backend/app`, `backend/config`, `backend/routes`, `render.yaml`)
- **Focus Areas:** Authentication & Authorization (`Sanctum`), AI Prompt Injection & LLM Output Safety, SSRF Prevention on URL Scans, User PII Privacy & 7-Day Retention, Rate Limiting.

---

## 1. Adversarial Audit Checklist

1. **Secrets in Code, Config, or Git History:**
   - Verify `GROQ_API_KEY`, `GOOGLE_SAFE_BROWSING_API_KEY`, `APP_KEY`, and `DB_PASSWORD` are loaded exclusively via `config()` / `env()` and never appear in `git log -p` or `frontend/src/`.
2. **Injection Defenses:**
   - **Prompt Injection:** Untrusted user SMS/emails pass through `meta-llama/llama-prompt-guard-2-86m` AND are wrapped inside strict XML delimiters (`<untrusted_scam_payload>...</untrusted_scam_payload>`) in `GroqAnalyzerService.php`.
   - **XSS:** React renders all AI `explanation`, `red_flags`, and `sanitized_content` strings via standard JSX text nodes (never `dangerouslySetInnerHTML`), and extracted URLs are rendered as non-clickable monospace `<code>` elements (`ExtractedUrlChip`) so users cannot accidentally click phishing links inside the UI.
   - **SQL Injection:** All database access uses Eloquent parameterized bindings via `app/Repositories/*`.
   - **SSRF:** Verify zero occurrences of `Http::get($url)`, `curl_exec`, or `file_get_contents($url)` against user-supplied URLs anywhere in `backend/app/`.
3. **Authentication & Session/Token Hardening:**
   - Every `/api/v1/*` route except `/auth/register` and `/auth/login` is wrapped in `auth:sanctum` + `active.user` middleware.
   - `/api/v1/admin/*` is wrapped in `EnsureUserIsAdmin` (`role === 'admin'`).
   - `backend/config/cors.php` restricts `allowed_origins` strictly to `env('FRONTEND_URL')` (no wildcard `*` in production).
4. **IDOR (Insecure Direct Object Reference):**
   - `GET /api/v1/scans/{scan}` and `DELETE /api/v1/scans/{scan}` invoke `$this->authorize('view', $scan)` / `$this->authorize('delete', $scan)` via `ScanPolicy`.
5. **Input Validation & Payload Caps:**
   - `StoreScanRequest` enforces `content` as `required|string|max:10000` and `input_type` as `nullable|in:auto,url,text,email`.
6. **Dependency CVEs:**
   - Run `cd backend && composer audit` and `cd frontend && npm audit --audit-level=high` before every release.
7. **Rate Limiting on Expensive Endpoints:**
   - `POST /api/v1/scans` uses named rate limiter `RateLimiter::for('scans', fn (Request $r) => Limit::perMinute(20)->by($r->user()?->id ?: $r->ip()))`.
   - `POST /api/v1/auth/login` and `/register` use `throttle:10,1` to block credential stuffing.
8. **Error Message & Log Leakage:**
   - `APP_DEBUG=false` in production; `PiiMaskingService` runs *before* any `Log::warning(...)` or exception context logging so raw phone numbers, OTPs, or Groq headers never leak into Render logs.

---

## 2. Severity-Ranked Remediation Tickets

| ID | Severity | Vulnerability / Risk | Location | Remediation | Effort |
|---|---|---|---|---|---|
| **SEC-01** | **Critical** | Unsanitized URL rendering as `<a href>` could allow users to click confirmed phishing links in Verdict/History views. | `frontend/src/components/scanner/ExtractedUrlChip.tsx` | Render all extracted URLs strictly as selectable plain-text `<code>` badges with a "Copy URL" button; never render clickable `<a>` anchors. | `0.5h` |
| **SEC-02** | **Critical** | Prompt injection in adversarial emails overriding Groq risk classification to `Low`. | `backend/app/Services/Scanner/GroqAnalyzerService.php` | Enforce two-stage `llama-prompt-guard-2-86m` screening + XML payload fencing + deterministic `High` override in `ScanOrchestratorService.php`. | `2h` |
| **SEC-03** | **High** | Unbounded token usage on `POST /api/v1/scans` exhausting Groq `8,000 TPM` free tier. | `backend/app/Providers/AppServiceProvider.php` & `ScanOrchestratorService.php` | Enforce `20 req/min` per-user throttle, `4,000`-char truncation, and `12h` `scan_caches` deduplication. | `1.5h` |
| **SEC-04** | **High** | Raw PII (phone numbers, OTPs) persisted in `scans` table or sent to Groq API. | `backend/app/Services/Scanner/PiiMaskingService.php` | Execute `PiiMaskingService::mask()` as Step 1 of `ScanOrchestratorService::analyze()` before caching, DB insert, or external API calls. | `1.5h` |
| **SEC-05** | **Medium** | Expired scans (>7 days) still visible if Render Cron job is delayed. | `backend/app/Repositories/ScanRepository.php` | Add mandatory `->where('expires_at', '>', now())` filter on all read queries in addition to hourly `scans:prune-expired`. | `0.5h` |
