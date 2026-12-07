# Clean Up Dead Code: ScamShield AI Maintenance Protocol

- **Scope:** Whole repository (`frontend/src`, `backend/app`, `backend/routes`, `backend/config`, `docs`).

---

## 1. Targets to Scan & Remove

1. **Unused Exports, Components, Hooks & Services:**
   - Unused React components, custom hooks, or TypeScript interfaces in `frontend/src/`.
   - Unused Laravel service methods, FormRequests, or Resources in `backend/app/`.
2. **Unreachable Branches & Commented-Out Blocks:**
   - Dead `if/else` heuristic branches, leftover `console.log` / `dd()` / `dump()` debug calls, and commented-out code blocks.
3. **Unused Package Dependencies:**
   - `frontend/package.json` packages not imported anywhere in `frontend/src/` or config files.
   - `backend/composer.json` packages not referenced in `backend/app/` or `backend/config/`.
4. **Duplicate Logic:**
   - Duplicate URL regexes or risk-badge color maps across frontend components (consolidate into `frontend/src/utils/risk.ts` and `backend/app/Services/Scanner/UrlExtractorAndHeuristicService.php`).
5. **Dead CSS & Unused Assets:**
   - Unused custom CSS classes in `frontend/src/index.css` and unreferenced SVG/image files in `frontend/public/`.

---

## 2. Verification-Before-Deletion Rules

- **Search First:** Before deleting any symbol, file, or dependency, run `rg "<symbol_or_filename>"` across the entire repo.
- **Account for Dynamic References:**
  - Laravel Policies (`ScanPolicy`, `ScamReportPolicy`), Artisan Commands (`app/Console/Commands/*`), and Service Providers are auto-discovered by convention — verify via `php artisan route:list` and `php artisan list` before touching them.
  - Vite dynamic route imports (`React.lazy(...)`) and Tailwind safelisted risk classes (`bg-emerald-500/15`, `bg-amber-500/15`, `bg-red-500/15`) count as active references.

---

## 3. Atomic Commit & Verification Workflow

Delete dead code in small, single-concern commits and run the full build + test suite after **each** deletion commit:

```bash
cd frontend && npm run typecheck && npm run lint && npm run build
cd backend && ./vendor/bin/pint --test && php artisan test
```

### Required Cleanup Summary Format
After completing cleanup, report:
1. Total files deleted and total lines removed (`git diff --stat`).
2. Every item skipped because dynamic usage could not be 100% ruled out.
