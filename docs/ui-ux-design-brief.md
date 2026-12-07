# Full UI & UX Design Brief: ScamShield AI

- **Screen / Flow Scope:** Authentication Flow (`/login`, `/register`), Primary Scam Scanner Workspace (`/scanner`), Scan History (`/history`), Community Scam Reporting (`/report`), and Admin Moderation & Analytics Dashboard (`/admin`).
- **Audience:** Everyday mobile & desktop internet users checking suspicious links/messages/emails (including Bengali & English speakers) and Admin moderators reviewing threats.
- **Brand:** High-trust, calm cybersecurity utility — deep slate/navy surfaces (`#0B1120` dark / `#F8FAFC` light-surface cards), crisp `Inter` + `Noto Sans Bengali` + `JetBrains Mono` typography, and unmistakable semantic risk badges (`Low` Emerald, `Medium` Amber, `High` Crimson).
- **Study References (Patterns Only — Do Not Copy):**
  1. **Bitdefender Scamio:** Frictionless single-box input accepting mixed text/links + structured "Why it looks suspicious" and "What to do next" cards.
  2. **VirusTotal:** Clear multi-source detection badges (`Threat Feed`, `Heuristics`, `AI Analysis`) and canonicalized URL breakdown.
  3. **Linear:** Fast keyboard-friendly tables, clean filter pills, and crisp status badges in Scan History and Admin Moderation.

---

## 1. Step-by-Step User Journeys

### Journey A: New User Sign-Up -> First Scam Scan
1. User lands on `/` -> redirected to `/login` (with tab/link to `/register`).
2. User registers (`Name`, `Email`, `Password`) -> token stored in memory/storage -> navigated to `/scanner`.
3. User pastes a suspicious SMS/email/link into the unified textarea (optional type selector: `Auto-Detect`, `URL`, `Message`, `Email`).
4. User clicks **Analyze for Scams** -> button enters loading state with 3-step live status (`1. Masking sensitive PII` -> `2. Checking threat feeds` -> `3. Groq AI multilingual reasoning`).
5. Verdict Card animates into view displaying Risk Banner (`HIGH RISK` / `MEDIUM RISK` / `LOW RISK`), Confidence Meter, PII-Masked Confirmation pill, Extracted URLs list, Red Flags, and Actionable Safety Steps in the input's language.
6. User clicks **Report as Scam** (pre-fills `/report` modal/page) or **Copy Safety Advice**.

### Journey B: Reviewing & Deleting Scan History
1. User navigates to `/history` via top/side nav.
2. Sees banner: *"Privacy Notice: All scan records are PII-masked and automatically deleted 7 days after creation."*
3. User filters by Risk Level (`All`, `High`, `Medium`, `Low`), expands any scan to review full AI explanation, or clicks trash icon -> confirmation popover -> deletes single scan (or **Clear All History**).

### Journey C: Admin Moderation & Threat Feed Sync
1. Admin user (`role === 'admin'`) sees **Admin** link in navigation -> opens `/admin`.
2. Reviews 4 KPI cards (`Total Scans`, `High-Risk Detections`, `Pending Reports`, `Active Threat Indicators`) and 7-day Risk Distribution chart.
3. Switches to **Report Queue** tab -> inspects sanitized payload + extracted URL -> clicks **Approve & Block** (selects `High`/`Medium` severity) or **Reject**.
4. Switches to **Users** tab to activate/suspend accounts or **Threat Feeds** panel to trigger manual PhishTank/OpenPhish sync.

---

## 2. Layout & Breakpoints per Screen

- **Breakpoints:** Mobile `< 640px` (`sm`), Tablet `640px–1023px` (`md`), Desktop `>= 1024px` (`lg`, max container width `1200px`, `24px` outer padding).
- **Navigation Shell:** Sticky top bar (`64px` height) with ScamShield logo, links (`Scanner`, `History`, `Report Scam`, conditional `Admin`), user email badge, and `Logout` button. Mobile collapses links into a bottom/drawer nav.
- **`/scanner` Layout:**
  - Desktop (`lg`): 2-column split (`45%` Input Composer on left, `55%` Verdict & Guidance Panel on right).
  - Mobile/Tablet (`< lg`): Stacked single column; Verdict Panel auto-scrolls into focus upon completion.
- **`/history` Layout:** Single-column container (`max-w-5xl`), filter bar on top, responsive card-list on `< md` and structured table on `>= md` with `Expires in Xd Yh` badge.
- **`/admin` Layout:** Top 4-column KPI grid (`1 col` mobile, `2 col` tablet, `4 col` desktop), 2-column analytics row (7-day stacked bar chart + top scam categories), followed by tabbed workspace (`Moderation Queue`, `User Management`, `Threat Feeds`).

---

## 3. Component Inventory & States

| Component | Default | Hover / Focus | Loading | Empty | Error |
|---|---|---|---|---|---|
| **`ScanComposer`** | Textarea (`min-h-[180px]`), char counter (`0/10,000`), type pills, primary CTA. | `2px` indigo focus ring (`#6366F1`), CTA darkens `#4F46E5`. | Textarea disabled, CTA shows spinner + step label. | Placeholder shows English & Bengali examples. | Red border `#EF4444` + inline message if empty or `> 10,000` chars. |
| **`VerdictBanner`** | Full-width header with risk icon, `LOW / MEDIUM / HIGH RISK` badge, confidence `%`, `Verified Blocklist` badge if overridden. | Subtle elevation shadow on source pills. | Shimmer skeleton block (`120px` high). | Helpful "Ready to scan" state card with privacy guarantees. | Amber warning banner if `ai_degraded = true` or red alert on API failure. |
| **`ExtractedUrlChip`** | Monospace URL pill (`break-all`), safe/flagged indicator. | Tooltip showing canonical domain. | Skeleton pill. | Hidden when `extracted_urls.length === 0`. | Red outline if flagged by Safe Browsing/heuristics. |
| **`HistoryRowCard`** | Risk pill, truncated sanitized snippet, language tag, `Expires in Xd`, delete button. | Subtle row highlight (`#1E293B` / `#F1F5F9`). | 5 skeleton rows. | Shield illustration + *"No scans in the last 7 days"* + CTA to `/scanner`. | Retry banner if `GET /api/v1/scans` fails. |
| **`AdminReportRow`** | Reporter email, report type, sanitized snippet, URL, `Approve` & `Reject` buttons. | Row highlight + expandable notes preview. | Table skeleton. | Checkmark illustration + *"No pending scam reports"*. | Toast notification if moderation PATCH fails. |

---

## 4. Typography & Color Tokens

- **Font Families:**
  - UI & Headings: `'Inter', 'Noto Sans Bengali', system-ui, sans-serif` (ensures crisp rendering for both Latin and Bengali scripts).
  - URLs, Hashes & Redacted Tokens: `'JetBrains Mono', monospace`.
- **Type Scale:** Page Title `24px / 700`, Section Heading `18px / 600`, Body `15px / 400` (`line-height: 1.6` for Bengali diacritics), Metadata/Badges `12px / 500`.
- **Color Tokens:**
  - Background Primary: `#0F172A` (Slate 900) | Surface Card: `#1E293B` (Slate 800) | Border: `#334155` (Slate 700)
  - Text Primary: `#F8FAFC` | Text Secondary: `#94A3B8`
  - Brand Accent: `#6366F1` (Indigo 500) / Hover `#4F46E5`
  - **Risk Low:** Text `#34D399`, Bg `rgba(16, 185, 129, 0.14)`, Border `#10B981`
  - **Risk Medium:** Text `#FBBF24`, Bg `rgba(245, 158, 11, 0.14)`, Border `#F59E0B`
  - **Risk High:** Text `#F87171`, Bg `rgba(239, 68, 68, 0.16)`, Border `#EF4444`

---

## 5. Motion & Accessibility

- **Motion:**
  - Verdict Card entrance: `opacity 0 -> 1` + `translateY(8px -> 0)`, `220ms cubic-bezier(0.16, 1, 0.3, 1)`.
  - Confidence bar fill: `width 0 -> target%`, `400ms ease-out`.
  - Respect `@media (prefers-reduced-motion: reduce)` by disabling transforms and transitions.
- **Accessibility (WCAG 2.1 AA):**
  - All text/badge pairs maintain `>= 4.5:1` contrast ratio; risk levels pair color with explicit icons and text labels (`LOW`, `MEDIUM`, `HIGH`), never color alone.
  - Verdict container uses `aria-live="polite"` so screen readers announce risk results automatically.
  - Every form input has an explicit `<label>` and `aria-describedby` for validation errors.
