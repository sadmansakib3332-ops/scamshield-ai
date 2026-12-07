# Turn a Task Into a Skill: `add-scam-detector-rule`

- **Repetitive Task Automated:** Adding a new regional or emerging scam heuristic rule (e.g., Bangladeshi bKash/Nagad PIN phishing, fake courier customs fees, or new suspicious TLDs) across the Laravel heuristic engine, PHPUnit test suite, and frontend scam-category label map.

---

## Skill File: `.AI/skills/add-scam-detector-rule/SKILL.md`

```markdown
---
name: add-scam-detector-rule
description: Add a new deterministic scam heuristic rule, scam category label, and PHPUnit regression test to ScamShield AI. Trigger when the user says "add a scam rule", "detect this scam pattern", "add heuristic for", or "support a new scam category".
---

# Add Scam Detector Rule

## Workflow
1. **Identify Pattern & Category:** Extract the scam pattern keywords/regexes, risky TLDs or brand-impersonation targets, risk weight (`medium` or `high`), and canonical `scam_category` snake_case key (e.g., `mfs_pin_phishing`).
2. **Update Backend Heuristic Engine:** Add the deterministic check to `backend/app/Services/Scanner/UrlExtractorAndHeuristicService.php` without breaking existing scoring weights or PII masking.
3. **Update Frontend Category Labels:** Add the human-readable badge label for the `scam_category` in `frontend/src/utils/scamCategories.ts` so the Verdict Card displays a clean title instead of raw snake_case.
4. **Add Unit & Feature Regression Tests:** Add positive and false-positive test cases in `backend/tests/Unit/ScannerHeuristicsTest.php`.
5. **Verify:** Run `cd backend && php artisan test --filter=ScannerHeuristicsTest` and `cd frontend && npm run typecheck`.

## Conventions
- Keep regexes case-insensitive and UTF-8 safe (`/u` modifier) so Bengali and Banglish patterns match reliably.
- Never allow a heuristic rule to execute external network calls.
- Ensure false-positive tests verify legitimate messages (e.g., official bank receipts without links or credential requests) remain `low` risk.

## Ask vs. Infer
- **Infer:** Canonical `scam_category` key, UTF-8 regex flags, frontend badge label, and test fixture structure.
- **Ask:** Only if the requested pattern overlaps with an existing category or if the user wants a deterministic `High` override vs. a weighted `Medium` heuristic signal.

## Definition of Done
- Rule added in `UrlExtractorAndHeuristicService.php` with `/u` UTF-8 flag.
- Category mapped in `frontend/src/utils/scamCategories.ts`.
- Positive + negative unit tests added and passing in `ScannerHeuristicsTest.php`.
```

---

## Dry-Run Verification Example

- **Input Trigger:** *"Add a scam rule to detect fake bKash/Nagad account-block SMS asking users to reply with their PIN or click a verification link."*
- **Dry-Run Result:**
  1. Adds `mfs_pin_phishing` regex (`/bKash|Nagad|Rocket|বিকাশ|নগদ/iu` + `/PIN|OTP|পিন|বন্ধ|block|suspend/iu`) in `UrlExtractorAndHeuristicService.php` (`+45` heuristic risk points, `High` when paired with a URL).
  2. Maps `mfs_pin_phishing: "Mobile Banking / MFS Phishing"` in `frontend/src/utils/scamCategories.ts`.
  3. Adds Bengali + English positive test cases and a legitimate Cash-In receipt negative test case in `ScannerHeuristicsTest.php` and passes `php artisan test`.
