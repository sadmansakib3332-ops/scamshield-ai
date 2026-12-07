# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## ScamShield AI frontend

The frontend includes scanner, history, reporting, login, registration, and admin screens. This project uses React 19, TypeScript, TanStack Start/Router, TanStack Query, Axios, Tailwind 4, and Lucide. TanStack Router replaces the originally requested React Router to preserve the hosting platform.

### Preview mode

Without VITE_API_BASE_URL, mock mode is enabled and opens a sample administrator workspace. All names, analytics, reports, threat indicators, and verdicts are illustrative. Mock data is held in browser memory and resets on page reload; it is not real authentication, AI inference, or threat intelligence. The token is stored locally for the Laravel bearer contract.

Demo login: alex@scamshield.ai / ScamShield123! (public sample credentials, never production credentials). New mock accounts receive only the user role.

### Connecting Laravel

Set VITE_API_BASE_URL to your deployed HTTPS Laravel URL ending in /api/v1 and VITE_USE_MOCK_API=false. Restart development after changing environment settings. The fallback localhost API cannot be reached by other visitors. Laravel must allow the app origin through CORS and accept Authorization: Bearer tokens. All API wrappers follow the uploaded endpoint contract.

Laravel must enforce authenticated ownership, role authorization, input validation, PII masking before persistence/inference, seven-day expiration and scheduled deletion, safe AI processing, and threat-feed moderation. Frontend guards are not a security boundary. No Cloud service or AI provider has been configured. Live API, AI, retention jobs, and external feed integration remain unverified until the Laravel service is supplied.

### Checks

Run bun run test --maxWorkers=2. Rule tests cover Bengali detection, phone/OTP/email masking, blocklist overrides, prompt manipulation flags, and seven-day timestamps. Browser checks cover scans, history, reporting, administration, and mobile layouts.
