# Implementation Plan: ScamShield AI (1-Month Build Sequence)

- **Target:** Complete v1 implementation of ScamShield AI (`React + TypeScript`, `Laravel`, `MySQL`, `Groq API`, `Render`).
- **Execution Rules:**
  - The application compiles and passes existing tests after **every single step**.
  - Riskiest unknowns (MySQL hash indexing, PII masking, Groq Structured Outputs + Prompt Guard, deterministic override, cross-origin Sanctum auth) are built and verified **first**.
  - Every step specifies files touched, changes, verification command, and size (`[S]`, `[M]`, `[L]`).

---

## Numbered Build Sequence

### Step 1 — Scaffold Backend (`Laravel`) & Frontend (`React + TypeScript`) `[M]` *(New Dependencies)*
- **Files Touched:** `backend/` (fresh Laravel 11/12 project + `laravel/sanctum`), `frontend/` (Vite React-TS template + `tailwindcss`, `react-router-dom`, `@tanstack/react-query`, `axios`, `lucide-react`), `AI.md`, `.gitignore`.
- **Changes:** Initialize directory structure, configure strict TypeScript (`tsconfig.json`), configure Laravel API routing (`bootstrap/app.php` / `routes/api.php`), and create `.env.example` files for both apps.
- **Verify:** `cd backend && php artisan test` and `cd frontend && npm run typecheck && npm run build` exit `0`.

### Step 2 — MySQL Schema Migrations, Models, Factories & Seeders `[M]` *(Database Migration)*
- **Files Touched:** `backend/database/migrations/*.php`, `backend/app/Models/{User,Scan,ScanCache,ThreatIndicator,ScamReport}.php`, `backend/database/factories/*.php`, `backend/database/seeders/DatabaseSeeder.php`.
- **Changes:** Create all 6 tables with `CHAR(64)` SHA-256 unique hash indexes (`indicator_hash`, `payload_hash`), `expires_at` indexes, Eloquent casts (`json`, `boolean`, `datetime`), relationships, and default Admin + Demo User seeders.
- **Verify:** `cd backend && php artisan migrate:fresh --seed` succeeds cleanly and seeds 1 admin + 1 standard user + sample threat indicators.

### Step 3 — Typed Repositories & Sanctum Bearer Authentication API `[M]`
- **Files Touched:** `backend/app/Repositories/*.php`, `backend/app/Http/Controllers/Api/V1/AuthController.php`, `backend/app/Http/Requests/Auth/*.php`, `backend/app/Http/Middleware/EnsureUserIsAdmin.php`, `backend/routes/api.php`, `backend/tests/Feature/AuthTest.php`.
- **Changes:** Implement register, login, logout, and `/me` endpoints issuing Sanctum tokens; enforce `is_active` check and `admin` role middleware.
- **Verify:** `cd backend && php artisan test --filter=AuthTest` passes (`201`, `200`, `401`, `403` cases).

### Step 4 — PII Masking & URL Extraction / Lexical Heuristic Services `[M]`
- **Files Touched:** `backend/app/Services/Scanner/PiiMaskingService.php`, `backend/app/Services/Scanner/UrlExtractorAndHeuristicService.php`, `backend/tests/Unit/ScannerHeuristicsTest.php`.
- **Changes:** Implement regex/pattern masking for phone numbers (including `+880` / local formats), OTP codes, emails, and account numbers; implement URL extraction from text/emails, canonicalization, SHA-256 hashing, Punycode/IDN checks, IP-host detection, risky TLDs, and brand Levenshtein similarity.
- **Verify:** `cd backend && php artisan test --filter=ScannerHeuristicsTest` passes across English, Bengali, and mixed payloads.

### Step 5 — Threat Intelligence Service & Scheduled Feed Sync `[M]`
- **Files Touched:** `backend/app/Services/Scanner/ThreatIntelligenceService.php`, `backend/app/Console/Commands/SyncThreatFeedsCommand.php`, `backend/routes/console.php`, `backend/tests/Feature/ThreatFeedSyncTest.php`.
- **Changes:** Implement MySQL `threat_indicators` SHA-256 lookup, Google Safe Browsing API v5 `urls:search` client (with graceful timeout fallback), and `threat-feeds:sync` command ingesting PhishTank/OpenPhish feeds.
- **Verify:** `cd backend && php artisan test --filter=ThreatFeedSyncTest` passes with mocked HTTP feeds.

### Step 6 — Groq Two-Tier AI Analyzer & Unified Scan Orchestrator `[L]`
- **Files Touched:** `backend/app/Services/Scanner/GroqAnalyzerService.php`, `backend/app/Services/Scanner/ScanOrchestratorService.php`, `backend/app/Http/Controllers/Api/V1/ScanController.php`, `backend/app/Http/Resources/ScanResource.php`, `backend/app/Policies/ScanPolicy.php`, `backend/tests/Feature/ScanPipelineTest.php`.
- **Changes:** Wire `llama-prompt-guard-2-86m` injection screen + `openai/gpt-oss-120b` (fallback `openai/gpt-oss-20b`) with strict JSON Schema output and input-language matching; enforce deterministic `High` override, `12h` `scan_caches` deduplication, per-user rate throttling (`20/min`), and `7-day` `expires_at`.
- **Verify:** `cd backend && php artisan test --filter=ScanPipelineTest` verifies JSON schema enforcement, multilingual prompts, deterministic override, and cache hits.

### Step 7 — Scan History Endpoints & 7-Day Auto-Pruning Command `[S]`
- **Files Touched:** `backend/app/Http/Controllers/Api/V1/ScanController.php`, `backend/app/Console/Commands/PruneExpiredScansCommand.php`, `backend/routes/console.php`, `backend/tests/Feature/ScanHistoryTest.php`.
- **Changes:** Implement paginated `GET /api/v1/scans` (filtering `expires_at > now()`), `DELETE /api/v1/scans/{scan}`, `DELETE /api/v1/scans`, and hourly `scans:prune-expired` command.
- **Verify:** `cd backend && php artisan test --filter=ScanHistoryTest` confirms manual delete, IDOR `403`, and automatic 7-day purge.

### Step 8 — Crowdsourced Scam Reporting & Admin Moderation API `[M]`
- **Files Touched:** `backend/app/Http/Controllers/Api/V1/ScamReportController.php`, `backend/app/Http/Controllers/Api/V1/AdminController.php`, `backend/app/Http/Resources/{ScamReportResource,AdminAnalyticsResource}.php`, `backend/tests/Feature/AdminModerationTest.php`.
- **Changes:** Implement user report submission (`pending`), admin queue review (`approve` promotes to `threat_indicators`; `reject` closes), user active/role management, analytics aggregations, and manual feed sync endpoint.
- **Verify:** `cd backend && php artisan test --filter=AdminModerationTest` verifies end-to-end promotion from report to deterministic `High` scan verdict.

### Step 9 — Frontend Auth, API Layer & Primary Scanner UI `[L]`
- **Files Touched:** `frontend/src/api/{client,auth,scans}.ts`, `frontend/src/context/AuthContext.tsx`, `frontend/src/pages/{LoginPage,RegisterPage,ScannerPage}.tsx`, `frontend/src/components/scanner/*.tsx`.
- **Changes:** Build typed API client, auth guards, multilingual Scan Composer, animated 3-step scan progress, Verdict Card (`Low`/`Medium`/`High`), PII-redaction badge, extracted URL chips, red flags, and safety actions.
- **Verify:** `cd frontend && npm run typecheck && npm run build` passes with zero warnings/errors.

### Step 10 — Frontend History, Scam Reporting & Admin Dashboard UI `[L]`
- **Files Touched:** `frontend/src/api/{reports,admin}.ts`, `frontend/src/pages/{HistoryPage,ReportPage,AdminDashboardPage}.tsx`, `frontend/src/components/admin/*.tsx`.
- **Changes:** Build Scan History list with risk filter, `Expires in` countdown, and single/bulk delete; build Scam Report form + status tracker; build Admin Dashboard with KPI cards, 7-day risk chart, moderation queue, user controls, and feed sync button.
- **Verify:** `cd frontend && npm run typecheck && npm run build` passes.

### Step 11 — Playwright E2E Suite, Security Audit & Render Deployment Blueprint `[M]` *(New Dependency: Playwright)*
- **Files Touched:** `frontend/playwright.config.ts`, `frontend/tests/e2e/*.spec.ts`, `render.yaml`, `.github/workflows/ci.yml`.
- **Changes:** Write independent Playwright tests covering auth, unified scan, history deletion, reporting, and admin approval; configure `render.yaml` for Static Site + Laravel Web Service + Cron Job.
- **Verify:** `cd frontend && npx playwright test` and `cd backend && php artisan test` pass 100%.
