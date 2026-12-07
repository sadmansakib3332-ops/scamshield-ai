# E2E Test Your Application: Playwright Suite

- **Flows Covered:** Authentication, Unified Scam Scan (URL + Multilingual Text + PII Masking), Scan History & Manual Delete, Crowdsourced Scam Reporting, Admin Moderation & Deterministic Override.
- **Stack:** React + TypeScript (`Vite`), Laravel API + MySQL 8.0, Playwright (`@playwright/test`), GitHub Actions CI.

---

## 1. Suite Design Rules

- **Core Paths First:** Test `Register/Login -> Unified Scan -> Verdict -> History Delete -> Report -> Admin Approve -> Re-Scan High Override` before secondary UI edge cases.
- **User-Visible Selectors Only:** Use `getByRole`, `getByLabel`, `getByPlaceholder`, and `getByText` — never brittle CSS or Tailwind class selectors.
- **One Unhappy Path per Flow:** Every core flow includes at least one failure test (invalid credentials, empty/oversized scan input, `403` admin route guard, `401` expired token redirect).
- **Zero Shared State:** Each test creates its own unique user email via timestamp/UUID or resets seeded state via a dedicated local test-helper command (`php artisan migrate:fresh --seed` in CI).
- **Execution Modes:** Headless in CI (`CI=true`), headed locally (`npx playwright test --headed --debug`), with screenshots and traces captured **on failure only** (`screenshot: 'only-on-failure'`, `trace: 'retain-on-failure'`).

---

## 2. Playwright Configuration (`frontend/playwright.config.ts`)

```ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  retries: process.env.CI ? 2 : 0,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: process.env.E2E_BASE_URL || 'http://127.0.0.1:5173',
    headless: !!process.env.CI,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});
```

---

## 3. Core E2E Test Specs (`frontend/tests/e2e/`)

1. **`auth.spec.ts`:**
   - *Happy:* Registers a new user and lands on `/scanner`.
   - *Unhappy:* Visiting `/scanner` while logged out redirects to `/login`; invalid password shows accessible error alert.
2. **`scanner.spec.ts`:**
   - *Happy:* Submits mixed English/Bengali scam message containing a phone number, OTP, and phishing URL -> verifies `HIGH` or `MEDIUM` verdict badge, red flags, safety actions, and `[REDACTED_PHONE]` / `[REDACTED_OTP]` masking.
   - *Unhappy:* Submitting empty input disables submit or displays validation error without calling API.
3. **`history.spec.ts`:**
   - *Happy:* Navigates to `/history`, verifies `Expires in 7d` badge, deletes the scan item, and confirms empty state.
   - *Unhappy:* Expired/invalid token triggers `401` handling and redirect to `/login`.
4. **`reporting-and-admin.spec.ts`:**
   - *Happy:* Standard user submits a scam URL report (`pending`) -> logs in as Admin -> opens `/admin` -> approves report -> logs back in as user -> scans same URL -> verifies `HIGH RISK` + `Verified Blocklist` badge.
   - *Unhappy:* Standard user navigating directly to `/admin` sees `403 Access Denied` / redirect to `/scanner`.

---

## 4. Running & Coverage Gap Disclosure

```bash
cd frontend && npx playwright test
```

### Known E2E Coverage Gaps (Covered by Laravel Feature/Unit Tests Instead)
- **Live External Google Safe Browsing / PhishTank Network Outages:** Simulated via Laravel `Http::fake()` in `ThreatFeedSyncTest.php` rather than live external traffic in Playwright.
- **7-Day Wall-Clock Expiration:** Verified in `ScanHistoryTest.php` using `Carbon::setTestNow(now()->addDays(8))` and `php artisan scans:prune-expired`.
