# AI.md — ScamShield AI Engineering & Agent Rules

ScamShield AI is an authenticated full-stack scam and fraud detection platform that analyzes suspicious URLs, messages, and emails in any language and returns unified `Low`/`Medium`/`High` verdicts, input-language explanations, and safety actions. Built with React + TypeScript, Laravel, MySQL, and the Groq API for deployment on Render.

## Tech Stack & Versions
- **Frontend (`frontend/`):** React `18.3+`, TypeScript `5.5+`, Vite `5.4+`, Tailwind CSS `3.4+`, React Router `6.x`, TanStack Query `5.x`, Axios `1.7+`, Playwright `1.48+`.
- **Backend (`backend/`):** PHP `8.3+`, Laravel `11.x` / `12.x`, Laravel Sanctum `4.x` (Bearer Token mode), Guzzle / Laravel `Http` client.
- **Database:** MySQL `8.0+` (`utf8mb4_unicode_ci`).
- **AI & Threat Feeds:** Groq API (`meta-llama/llama-prompt-guard-2-86m`, `openai/gpt-oss-120b`, fallback `openai/gpt-oss-20b`), Google Safe Browsing API v5 (`urls:search`), PhishTank & OpenPhish feeds.
- **Hosting:** Render (`scamshield-frontend` Static Site, `scamshield-api` Web Service, `scamshield-cron` Cron Job).

## Commands
- **Frontend Dev:** `cd frontend && npm install && npm run dev`
- **Frontend Build:** `cd frontend && npm run build`
- **Frontend Typecheck & Lint:** `cd frontend && npm run typecheck && npm run lint`
- **Frontend E2E:** `cd frontend && npx playwright test`
- **Backend Dev:** `cd backend && composer install && php artisan serve`
- **Backend Migrate & Seed:** `cd backend && php artisan migrate --seed`
- **Backend Test:** `cd backend && php artisan test`
- **Backend Lint:** `cd backend && ./vendor/bin/pint --test`
- **Threat Feed Sync:** `cd backend && php artisan threat-feeds:sync`
- **7-Day History Prune:** `cd backend && php artisan scans:prune-expired`

## Architecture
- `frontend/src/api/` — Typed Axios client (`Authorization: Bearer <token>`) and DTO interfaces matching Laravel `JsonResource` outputs.
- `frontend/src/features/scanner/` — Unified scan input, verdict card, red-flag list, safety actions, and report modal.
- `frontend/src/features/history/` — User scan history table/cards, search/filter, manual delete, and 7-day TTL countdown.
- `frontend/src/features/admin/` — Admin-only moderation queue, user management, analytics charts, and feed sync controls.
- `backend/app/Services/Scanner/` — Orchestrated detection pipeline:
  - `PiiMaskingService.php` — Masks phone numbers, OTPs, emails, and account numbers before DB write or external API calls.
  - `UrlExtractorAndHeuristicService.php` — Canonicalizes URLs, computes SHA-256 `indicator_hash`, and runs lexical phishing checks.
  - `ThreatIntelligenceService.php` — Queries MySQL `threat_indicators` and Google Safe Browsing API v5.
  - `GroqAnalyzerService.php` — Runs Prompt Guard (`llama-prompt-guard-2-86m`) and structured JSON analysis (`openai/gpt-oss-120b`).
  - `ScanOrchestratorService.php` — Merges signals, enforces deterministic `High` override, checks/writes `scan_caches`, and persists `scans`.
- `backend/app/Repositories/` — Typed Eloquent query helpers per table; never write raw SQL inside controllers.

## Code Conventions
- Enforce strict TypeScript (`"strict": true`); ban `any` in `frontend/src/`.
- Keep Laravel controllers thin: validate via `FormRequest`, delegate to `Services/`, return `JsonResource`.
- All API routes live under `/api/v1/` and return consistent JSON envelopes (`{ "data": ... }` or `{ "message": ..., "errors": ... }`).
- Enforce authorization via Laravel Policies (`ScanPolicy`, `ScamReportPolicy`) and `EnsureUserIsAdmin` middleware.

## Hard Rules (Non-Negotiables)
- **NEVER** fetch, curl, or scrape user-submitted URLs from the Laravel backend (SSRF & malware risk).
- **NEVER** persist unmasked user payloads or send raw PII to Groq API; always pass through `PiiMaskingService` first.
- **NEVER** allow an LLM `Low` or `Medium` score to downgrade a deterministic `High` match from Safe Browsing v5, PhishTank/OpenPhish, or approved `threat_indicators`.
- **NEVER** promote user `scam_reports` into `threat_indicators` without explicit Admin approval.
- **NEVER** modify `backend/database/migrations/*`, `.env*`, `render.yaml`, or `backend/config/auth.php` without explicit human approval.
- **NEVER** commit secrets, API keys, or `.env` files.

## Week-1 Gotchas
- **Cross-Origin Render Auth:** Frontend and backend deploy as separate Render services; use Sanctum Bearer tokens (`Authorization: Bearer`), NOT session cookies.
- **MySQL Index Key Limit:** Never index `TEXT` or `VARCHAR(2048)` URL columns directly under `utf8mb4` (exceeds `3072-byte` InnoDB limit); always index fixed-length `CHAR(64)` SHA-256 hashes (`indicator_hash`, `payload_hash`).
- **Groq Free-Tier Token Cap (`8,000 TPM`):** Truncate sanitized input to `4,000` chars and check `scan_caches` (`12h` TTL) before calling Groq.
- **7-Day Auto-Deletion:** Every new `scans` row must set `expires_at = now()->addDays(7)`; filter `expires_at > now()` in queries so expired rows disappear immediately even before the hourly cron runs.
