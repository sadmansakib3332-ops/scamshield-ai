# Hooks as Guardrails: ScamShield AI Automation

- **Stack & Package Managers:** `React + TypeScript` (`npm`), `Laravel 11/12 + PHP 8.3` (`composer` / `php artisan`).

---

## 1. Hook Scripts (`.ai/hooks/`, Under 20 Lines Each)

### `post-edit-check.sh` (`PostToolUse` — Typecheck & Lint After File Edits)
```bash
#!/usr/bin/env bash
set -e
FILE="$1"
if [[ "$FILE" == frontend/* ]]; then
  cd frontend && npm run typecheck --silent && npm run lint --silent
elif [[ "$FILE" == backend/*.php ]]; then
  cd backend && ./vendor/bin/pint --test "$FILE"
fi
```

### `pre-edit-guard.sh` (`PreToolUse` — Block Edits to Protected Paths)
```bash
#!/usr/bin/env bash
FILE="$1"
case "$FILE" in
  backend/database/migrations/*|.env*|*/.env*|render.yaml|backend/config/auth.php)
    echo "BLOCKED: $FILE is a protected path. Request explicit human approval first." >&2
    exit 1
    ;;
esac
exit 0
```

### `stop-test-gate.sh` (`Stop` — Run Full Test Suite Before Session Ends)
```bash
#!/usr/bin/env bash
set -e
(cd backend && php artisan test --stop-on-failure)
(cd frontend && npm run typecheck && npm run build)
```

### `notify-input.sh` (`Notification` — Terminal Bell Alert When Sign-Off Needed)
```bash
#!/usr/bin/env bash
printf '\a[ScamShield AI] Human approval or input required.\n'
```

---

## 2. Configuration (`.ai/settings.json`)

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "command": "bash .ai/hooks/pre-edit-guard.sh \"$FILE_PATH\""
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "command": "bash .ai/hooks/post-edit-check.sh \"$FILE_PATH\""
      }
    ],
    "Stop": [
      {
        "command": "bash .ai/hooks/stop-test-gate.sh"
      }
    ],
    "Notification": [
      {
        "command": "bash .ai/hooks/notify-input.sh"
      }
    ]
  }
}
```

---

## 3. Intentional Trigger Verification

1. Make scripts executable: `chmod +x .ai/hooks/*.sh`.
2. **Test `PreToolUse`:** Run `bash .ai/hooks/pre-edit-guard.sh backend/database/migrations/0001_01_01_000000_create_users_table.php` -> verify exit code `1` and `BLOCKED:` message.
3. **Test `PostToolUse`:** Introduce a temporary TypeScript type error in `frontend/src/` and run `bash .ai/hooks/post-edit-check.sh frontend/src/App.tsx` -> verify non-zero exit with exact compiler error, then revert.
4. **Test `Stop`:** Run `bash .ai/hooks/stop-test-gate.sh` -> verify exit code `0` once backend tests and frontend build pass.
