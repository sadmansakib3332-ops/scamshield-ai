# Ultra Plan Mode: ScamShield AI Full-Stack Architecture

- **Task:** Architect and deliver the complete ScamShield AI web application (all 9 modules) from a greenfield repository containing only `README.md`.
- **Constraints:**
  - **Deadline:** 1 Month (4 weeks total across setup, core detection pipeline, history/reporting, admin dashboard, testing, and Render deployment).
  - **Stack:** React + TypeScript (Frontend), Laravel + PHP 8.3 (Backend), MySQL 8.0 (Database), Groq API + Google Safe Browsing v5 + PhishTank/OpenPhish (Detection), Render (Hosting).
  - **No-Go Zones:** No direct HTTP requests to user-submitted URLs; no unmasked PII in DB/LLM logs; no unmoderated crowdsourced blocklist updates; no secrets committed to Git.

---

## 1. Repository File Inventory (Current vs. Planned)

### Current Files
- `README.md` — Contains CSE4104 project overview, Team Phoenix roster, 9 feature bullets, and legacy stack description (to be updated to reflect the React TS + Laravel + MySQL + Groq stack).

### Target Core Files to Create
- `AI.md` — Repository-specific AI coding agent rules, commands, and non-negotiables.
- `render.yaml` — Infrastructure-as-code blueprint defining `scamshield-frontend`, `scamshield-api`, and `scamshield-cron` services.
- `backend/database/migrations/*.php` — Schema definitions for `users`, `personal_access_tokens`, `scans`, `scan_caches`, `threat_indicators`, and `scam_reports`.
- `backend/app/Services/Scanner/PiiMaskingService.php` — Regex + entity redactor stripping phone numbers, OTPs, emails, and bank/MFS accounts.
- `backend/app/Services/Scanner/UrlExtractorAndHeuristicService.php` — URL extraction, canonicalization, SHA-256 hashing, and lexical phishing scoring.
- `backend/app/Services/Scanner/ThreatIntelligenceService.php` — Local MySQL `threat_indicators` lookup + Google Safe Browsing API v5 client.
- `backend/app/Services/Scanner/GroqAnalyzerService.php` — Groq `llama-prompt-guard-2-86m` injection guard + `openai/gpt-oss-120b` structured JSON verdict generator.
- `backend/app/Services/Scanner/ScanOrchestratorService.php` — Coordinates caching, deterministic checks, AI inference, conflict resolution, and 7-day TTL persistence.
- `backend/app/Http/Controllers/Api/V1/*.php` — Thin REST controllers for Auth, Scans, Reports, and Admin operations.
- `backend/app/Console/Commands/SyncThreatFeedsCommand.php` & `PruneExpiredScansCommand.php` — Scheduled tasks for feed ingestion and 7-day history deletion.
- `frontend/src/api/*.ts` — Typed HTTP client and request/response DTO contracts.
- `frontend/src/pages/*.tsx` — Login, Register, Scanner Dashboard, Scan History, Scam Report, and Admin Dashboard pages.

---

## 2. Current Behavior vs. Target Behavior

| Dimension | Current Behavior | Target Behavior |
|---|---|---|
| **Codebase** | Only `README.md` exists on `main`. | Monorepo with `frontend/` (React TS), `backend/` (Laravel API), `docs/`, `AI.md`, and `render.yaml`. |
| **Authentication** | None. | Mandatory login/registration via Laravel Sanctum Bearer tokens with `user` and `admin` roles. |
| **Scam Detection** | None. | Unified text/URL/email pipeline: PII Masking -> Cache Check -> URL Extraction & Heuristics -> MySQL Threat Feeds + Safe Browsing v5 -> Groq Prompt Guard + Structured LLM -> Deterministic Override. |
| **Language Support** | Unspecified. | Any input language (English, Bengali, Banglish, etc.) with AI explanations and safety steps returned in the input's language. |
| **Data Retention** | None. | User manual delete + automated 7-day expiration (`expires_at`) enforced by query scope and hourly cron. |
| **Moderation** | None. | User scam reports enter `pending` queue; Admin approves to promote into `threat_indicators` or rejects. |

---

## 3. Architectural Approaches & Tradeoffs

### Approach A: Synchronous Modular Pipeline in Laravel + MySQL Cache (Selected)
- **Design:** A single Laravel API orchestrates sequential service classes (`PiiMaskingService` -> `ThreatIntelligenceService` -> `GroqAnalyzerService`) synchronously within a `2–3s` request lifecycle, backed by MySQL `scan_caches` (`12h` TTL) and scheduled Render Cron jobs for threat-feed sync and 7-day scan pruning.
- **Complexity:** Low–Medium.
- **Risk:** Medium (Groq `429` rate limits or slow external API calls could stall HTTP workers if timeouts are unbounded).
- **Blast Radius:** Isolated to `ScanOrchestratorService`; mitigable via strict `8s` HTTP timeouts, model fallback (`gpt-oss-120b` -> `gpt-oss-20b`), and graceful heuristic-only fallback.

### Approach B: Asynchronous Queue-Based Scan Processing + Frontend Polling
- **Design:** `POST /api/v1/scans` dispatches a Laravel database queue job and returns `202 Accepted` with a `scan_id`; React polls `GET /api/v1/scans/{id}` every `1s` until completion.
- **Complexity:** High (requires persistent background queue worker service on Render, job failure states, and polling state machine in React).
- **Risk:** Medium–High (extra Render worker cost/configuration and potential queue backlog on free/starter tiers).
- **Blast Radius:** Touches API contracts, frontend state management, and Render infrastructure.

### Approach C: Separate Python FastAPI ML Microservice + Laravel Backend
- **Design:** Run a standalone Python service alongside Laravel for TF-IDF/Scikit-learn inference plus Groq calls.
- **Complexity:** High (two backend runtimes, inter-service auth, cold starts on Render).
- **Risk:** High (exceeds 1-month timeline complexity and duplicates Groq/heuristic capabilities).
- **Blast Radius:** Full deployment and debugging surface.

---

## 4. Selected Approach & Justification

**Selected: Approach A — Synchronous Modular Pipeline in Laravel + MySQL Cache.**
Groq's low-latency inference (~0.5–1.5s) makes synchronous HTTP responses fast enough for immediate UX without running a separate Render queue worker. Combining deterministic MySQL threat-feed lookups, Safe Browsing v5, and Groq Prompt Guard + Structured Outputs inside cleanly separated Laravel service classes delivers all 9 features reliably within the 1-month deadline.

---

## 5. Small Verifiable Steps

1. **Scaffold Monorepo & Tooling:** Initialize `backend/` (Laravel + Sanctum) and `frontend/` (Vite + React + TS + Tailwind). *Check:* `php artisan --version` and `npm run build` succeed.
2. **Database Schema & Repositories:** Create MySQL migrations, models, factories, seeders, and repositories. *Check:* `php artisan migrate:fresh --seed && php artisan test` passes.
3. **Auth & Role Middleware:** Implement `/api/v1/auth/*` endpoints, `EnsureUserIsAdmin`, and React AuthContext/ProtectedRoutes. *Check:* Feature tests verify `201`, `200`, `401`, and `403` responses.
4. **Deterministic Detection Services:** Build `PiiMaskingService`, `UrlExtractorAndHeuristicService`, `ThreatIntelligenceService`, and `SyncThreatFeedsCommand`. *Check:* Unit tests verify PII masking, URL extraction, SHA-256 feed lookup, and Safe Browsing mocking.
5. **Groq AI & Unified Orchestrator:** Build `GroqAnalyzerService` and `ScanOrchestratorService` with caching and deterministic `High` override. *Check:* Integration tests verify JSON schema parsing, input-language output, and override precedence.
6. **Scan History & 7-Day Auto-Delete:** Implement `GET/DELETE /api/v1/scans` and `scans:prune-expired` scheduler. *Check:* Feature test confirms expired records are excluded and pruned.
7. **Scam Reporting & Admin Moderation:** Build `/api/v1/reports` and `/api/v1/admin/*` endpoints + React Admin Dashboard. *Check:* Approving a report inserts into `threat_indicators` and forces subsequent scans of that URL to `High` risk.
8. **E2E Verification & Render Blueprint:** Run Playwright suite across all flows and validate `render.yaml` build/start commands. *Check:* All Playwright specs pass headless.

---

## 6. Risks & Exact Rollbacks

| Risk | Impact | Exact Rollback |
|---|---|---|
| **Groq `429` Rate Limit (`8,000 TPM`)** | Scans fail with HTTP 500 during demo. | Catch `RequestException` in `GroqAnalyzerService`, fall back to `openai/gpt-oss-20b`, then return heuristic-only `200` verdict; revert prompt changes via `git checkout -- backend/app/Services/Scanner/GroqAnalyzerService.php`. |
| **Safe Browsing API Quota / Key Error** | URL scans stall or throw exceptions. | Set `SAFE_BROWSING_ENABLED=false` in `.env` so `ThreatIntelligenceService` uses local MySQL `threat_indicators` + heuristics cleanly. |
| **Bad Migration on MySQL** | Database schema broken or index key too long. | Run `php artisan migrate:rollback --step=1`, fix column/hash index definition, and re-run `php artisan migrate`. |
| **CORS / Sanctum Token Mismatch on Render** | Frontend receives `401` or CORS preflight failure. | Revert `backend/config/cors.php` and `FRONTEND_URL` env var to previous known-good origin allowlist. |

---

## 7. Explicit Sign-Off Flags

Before modifying or deploying any of the following sensitive areas, require explicit human approval:
1. **[AUTH]:** `backend/config/auth.php`, `backend/config/sanctum.php`, `backend/config/cors.php`, and admin role elevation logic.
2. **[THREAT-FEED PROMOTION]:** Automated or admin-triggered writes into `threat_indicators` that globally classify domains/URLs as `High` risk.
3. **[PROD DATA & 7-DAY PRUNING]:** `backend/database/migrations/*` and `PruneExpiredScansCommand` destructive `DELETE` operations on `scans`.
