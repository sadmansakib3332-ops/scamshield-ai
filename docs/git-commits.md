# Write Clean Git Commits: ScamShield AI Conventions

- **Working Branch:** `agent/scamshield-ai`
- **Commit Format:** Combines governance prefix with Conventional Commits structure:
  `agent: <type>(<scope>): <imperative summary under 50 chars>`

---

## 1. Allowed Types & Scopes

- **Types:** `feat`, `fix`, `refactor`, `chore`, `docs`, `test`
- **Scopes:** `auth`, `scanner`, `groq`, `threat-feeds`, `history`, `reports`, `admin`, `db`, `ui`, `e2e`, `deploy`

### Examples
- `agent: feat(scanner): add PII masking and URL extractor`
- `agent: feat(groq): enforce structured JSON and language match`
- `agent: fix(db): index SHA-256 hash for threat indicators`
- `agent: test(admin): verify report approval promotes indicator`

---

## 2. Commit Hygiene Rules

1. **Split Unrelated Changes:** Never mix frontend UI changes, backend migrations, and refactoring in a single commit.
2. **Imperative Subject Line:** Keep the description under `50` characters in imperative mood (*"add"*, *"fix"*, *"enforce"*, not *"added"* or *"fixes"*).
3. **Body Explains WHY:** Wrap body lines at `72` characters explaining why the change was needed and referencing the CSE4104 task/ticket ID (e.g., `Refs: CSE4104-04`).
4. **Never Mix Refactor + Behavior Change:** Commit structural refactors separately from feature or bugfix commits.
5. **Zero Secrets or Generated Artifacts:** Never stage `.env`, `.env.production`, `backend/vendor/`, `frontend/node_modules/`, `frontend/dist/`, or SQLite/log dumps.

---

## 3. Pre-Commit Staging Review Protocol

Before executing `git commit`, always inspect `git status` and `git diff --cached`, present the planned file-by-file commit breakdown with exact commit messages, and commit one logical unit at a time.
