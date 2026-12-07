# Debug an Error Fast: ScamShield AI Diagnostic Playbook

- **Rule:** Never guess. Follow the 8-step evidence-driven protocol whenever an error occurs in Laravel, MySQL, Groq API, or React.

---

## Mandatory 8-Step Debugging Protocol

1. **Read the Stack Trace:** Open the exact file and line number cited in `backend/storage/logs/laravel.log` or the browser console/network trace.
2. **State Expected vs. Actual in 1 Line:** Write a single sentence contrasting expected behavior against actual failure.
3. **List 3 Hypotheses Ranked by Likelihood:** Rank potential root causes from most probable to least probable.
4. **Prove or Kill Each Hypothesis with Evidence:** Inspect request/response logs, run a targeted `php artisan test` / `tinker` check, or inspect MySQL state — never guess.
5. **Fix the Root Cause, Not the Symptom:** Apply the minimal structural fix at the source.
6. **Search the Repo for the Same Pattern:** Run `rg` / `grep` across `backend/` and `frontend/` to ensure the same anti-pattern does not exist elsewhere.
7. **Add a Regression Test:** Write a PHPUnit/Pest or Playwright test that fails without the fix and passes with it.
8. **Write a 2-Line Postmortem:** Summarize (1) why it broke and (2) what guardrail prevents it from recurring.

---

## Project-Specific Failure Playbooks

### Playbook A: `POST /api/v1/scans` Returns `ai_degraded: true` or HTTP `502/429`
- **Expected vs. Actual:** Expected Groq `openai/gpt-oss-120b` to return structured JSON verdict within `3s`; actual response fell back to heuristic-only or timed out.
- **Ranked Hypotheses:**
  1. Groq free-tier rate limit (`8,000 TPM` / `30 RPM`) exceeded due to oversized input or missing `scan_caches` hit.
  2. Groq structured JSON schema validation failed on non-Latin script output.
  3. Invalid or expired `GROQ_API_KEY` in Render environment variables.
- **Evidence Check:** Inspect `Log::warning('Groq inference failed', ...)` status code (`429` vs `400` vs `401`) and check `mb_strlen($sanitizedContent)`.
- **Regression Test:** `ScanPipelineTest::test_falls_back_gracefully_when_groq_returns_429`.

### Playbook B: React Receives `401 Unauthenticated` or CORS Error on Render
- **Expected vs. Actual:** Expected authenticated `/api/v1/scans` call from `scamshield-frontend.onrender.com` to succeed; actual browser console shows CORS or `401`.
- **Ranked Hypotheses:**
  1. `FRONTEND_URL` in Render `scamshield-api` env vars does not match the exact `https://` origin of `scamshield-frontend`.
  2. `axios` interceptor failed to attach `Authorization: Bearer <token>` or token was revoked after `is_active = false`.
  3. `SANCTUM_STATEFUL_DOMAINS` misconfigured to expect cookies instead of Bearer tokens.
- **Evidence Check:** Inspect browser DevTools Network tab for `Access-Control-Allow-Origin` response header and `Authorization` request header.
- **Regression Test:** `AuthTest::test_bearer_token_authenticates_cross_origin_requests`.

### Playbook C: MySQL Migration Fails with `SQLSTATE[42000]: 1071 Specified key was too long`
- **Expected vs. Actual:** Expected `php artisan migrate` to create `threat_indicators` and `scan_caches`; actual migration threw `1071` index key length error.
- **Ranked Hypotheses:**
  1. A `UNIQUE` or `INDEX` was accidentally placed on a `VARCHAR(>768)` or `TEXT` URL column under `utf8mb4` (`4 bytes/char`).
  2. Missing `CHAR(64)` SHA-256 hash column (`indicator_hash` / `payload_hash`).
- **Evidence Check:** Inspect migration file for `->unique()` or `->index()` calls on string columns wider than `191` chars.
- **Regression Test:** Run `php artisan migrate:fresh` against MySQL 8.0 in CI.
