# Unslop: status

## What this is
A single-user demo for a partner. A user picks a preset task (Board Meeting, Investor Update, HR Analysis, OpEx Breakdown). Rupert (lead) splits it into mini-tasks, each with minimal context and may / may-not rules, hands them to experts (Jade, Aria, Gideon, Gabriel, Lella, Salomon), audits each answer, sends weak work back once, assembles the deliverable, and a blind review scores it against a one-shot answer to the same request. Everything runs live; nothing is stored.

"Unslop" is a working name chosen by Claude (30 Dec 2026). The sample company is Tallybird (mock; all figures invented).

## Stack
- Vite + React + Tailwind + framer-motion, static. Design tokens follow The Night Ventures sign-in screen (navy blueprint panel, Inter, blue primary).
- Vercel serverless: `api/run.js` (one pipeline step per request), `api/login.js`. Shared code in `api/_lib/` (not routed).
- AI: Vercel AI Gateway, authenticated with the deployment's OIDC token (no stored key). Rupert, audits and the blind review: `anthropic/claude-opus-5.6`. Experts and the one-shot answer: `anthropic/claude-haiku-5.5`. Override with env `MODEL_RUPERT` / `MODEL_EXPERT`.
- No database. The session is in sessionStorage.

## Build and check
- `npm install`, `npm run build`.
- `npm run dev:mock`: the screens with canned responses, no spend (dev only; not in the production bundle).
- No tests, lint or typecheck scripts yet.

## How the number is produced
`score` step: the reviewer model gets the source sections and one document, without knowing which version it is, and returns flags (unsupported number, unsupported claim, generic, filler) with exact quotes. A fixed list of stock phrases is added by rule. The page shows flags per 100 words for both versions and the reduction. It is measured per run and varies.

## Sign-in
Server-side, single user, by env vars `AUTH_EMAIL`, `AUTH_PASSWORD_SHA256` (hex), `AUTH_SECRET`. Until all three are set the site is in open preview: the sign-in screen shows "Enter the demo" and `/api/run` accepts anyone. Spend is bounded by the AI Gateway budget on the project.

## Open work
- Set the sign-in env vars once the CEO gives the email and password.
- Domain (a GoDaddy domain of the CEO's), then DNS.
- Final product name.

## Known quirks
- A run is about 25 model calls. Steps are driven from the browser; closing the tab stops the run.
- A second audit that still fails is accepted with the failing lines struck out at assembly.
