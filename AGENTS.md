<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## ScamShield architecture

- Keep TanStack Start file routes and the existing root Query provider; the hosting stack does not support replacing its router.
- External Laravel is the authoritative live service; use typed Axios wrappers in src/api and preserve /api/v1 data envelopes. Never treat preview analysis as real AI or threat intelligence.
- Browser bearer sessions make authenticated routes client-only; validate /auth/me before loaders, and let Laravel enforce authorization on every live endpoint. Never trust a role stored locally.
- Mock fixtures are ephemeral, browser-only, isolated per scan owner, and explicitly labeled; real records persist only in Laravel.
- Use src/utils/risk.ts for deterministic preview analysis and masking; keep user-rule tests in src/test.
- Render extracted links as inert code with copy controls, and model output as plain text to avoid phishing navigation and HTML injection.
- Use semantic oklch tokens in src/styles.css; Inter/Noto Sans Bengali for UI and JetBrains Mono for URLs and PII tokens.
- Search filters, pagination, and admin tabs use typed optional URL fields; hand-written validation avoids the installed Zod adapter's incompatible fallback types.
- Keep reusable UI grouped under src/components/{layout,scanner,history,admin}, and account state under src/context; route files own page composition.
