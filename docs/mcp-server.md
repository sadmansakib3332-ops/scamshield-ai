# MCP Server Setup: ScamShield AI

- **Services / APIs:** Local MySQL 8.0 Database (`scamshield_ai`) & GitHub Repository (`Tanvir8101/ScamShield-AI`)
- **Jobs to Be Done:**
  1. Inspect live MySQL schema, `threat_indicators`, `scan_caches`, and `scam_reports` rows during development and debugging without writing ad-hoc scripts.
  2. Read/update GitHub issues, PRs, and CI runs for `Tanvir8101/ScamShield-AI`.

---

## 1. Selected Existing MCP Servers (Verified Sources)

1. **MySQL MCP Server:** `@benborla29/mcp-server-mysql` (open-source Node/TypeScript MCP server for MySQL schema inspection and read-only/controlled queries).
2. **GitHub MCP Server:** `@modelcontextprotocol/server-github` (official Model Context Protocol GitHub server).

*(No custom MCP server scaffolding is required since both maintained servers cover our exact database and repository workflows.)*

---

## 2. Installation & Project-Scoped Configuration (`.vscode/mcp.json` / `.cursor/mcp.json`)

### Pre-Cache Packages
```bash
npx -y @benborla29/mcp-server-mysql --version
npx -y @modelcontextprotocol/server-github --version
```

### Project-Scoped Config (`.vscode/mcp.json`)
Wire all secrets through environment variables — **never** hardcode credentials in `mcp.json`:

```json
{
  "servers": {
    "scamshield-mysql": {
      "command": "npx",
      "args": ["-y", "@benborla29/mcp-server-mysql"],
      "env": {
        "MYSQL_HOST": "${env:DB_HOST}",
        "MYSQL_PORT": "${env:DB_PORT}",
        "MYSQL_USER": "${env:DB_USERNAME}",
        "MYSQL_PASS": "${env:DB_PASSWORD}",
        "MYSQL_DB": "${env:DB_DATABASE}",
        "ALLOW_INSERT_OPERATION": "false",
        "ALLOW_UPDATE_OPERATION": "false",
        "ALLOW_DELETE_OPERATION": "false"
      }
    },
    "scamshield-github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "${env:GITHUB_PERSONAL_ACCESS_TOKEN}"
      }
    }
  }
}
```

---

## 3. Allowed Tools & Security Guardrails

Enable **only** the minimal toolset needed:
- `scamshield-mysql`: `mysql_query` (strictly read-only `SELECT` / `DESCRIBE` / `SHOW INDEX` because write flags are set to `"false"`).
- `scamshield-github`: `get_file_contents`, `list_issues`, `create_issue`, `list_pull_requests`.

---

## 4. End-to-End Verification

1. Export local env vars (`export DB_HOST=127.0.0.1 DB_PORT=3306 DB_USERNAME=root DB_PASSWORD=... DB_DATABASE=scamshield_ai`).
2. Invoke `mysql_query` with:
   ```sql
   SELECT table_name, table_rows FROM information_schema.tables WHERE table_schema = DATABASE();
   ```
3. **Expected Output:**
   ```json
   [
     { "table_name": "users", "table_rows": 2 },
     { "table_name": "scans", "table_rows": 0 },
     { "table_name": "scan_caches", "table_rows": 0 },
     { "table_name": "threat_indicators", "table_rows": 25 },
     { "table_name": "scam_reports", "table_rows": 0 }
   ]
   ```

---

## 5. One-Line Tool Reference for Future Sessions

- `scamshield-mysql:mysql_query` — Run read-only SQL queries to inspect table schemas, indexes, cached verdicts, or seeded threat indicators.
- `scamshield-github:get_file_contents` — Read files or check branch state on `Tanvir8101/ScamShield-AI`.
- `scamshield-github:list_issues` — Check open CSE4104 task tickets before creating branches or commits.
