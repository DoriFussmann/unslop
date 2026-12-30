# Stop The Slop: status (repo and Vercel project are still named `unslop`)

## What this is
A single-user demo for a partner. A user picks a preset task (Board Meeting, Investor Update, HR Analysis, OpEx Breakdown). Rupert (lead) splits it into mini-tasks, each with minimal context and may / may-not rules, hands them to the experts its field needs (Jade Finance, Gideon Data & KPIs, Aria Product, Vera R&D, Leo Sales & Marketing, Ellis HR, Dante Funding, Salomon Industry, Lella Narrative), audits each answer, sends weak work back once, assembles the deliverable, and a blind review scores it against a one-shot answer to the same request. Everything runs live; nothing is stored.

Named "Stop The Slop" by the CEO (30 Dec 2026); first built as "Unslop". The sample company is Tallybird (mock; all figures invented).

## Where it lives (30 Dec 2026)
- Live: https://epicaistuff.com (www redirects to it). Also https://unslop-ecru.vercel.app.
- Vercel project `unslop` in the team "Dori's projects" (Hobby). Claude's connection cannot create projects in "Live Projects".
- AI Gateway credit is on "Dori's projects"; the project has a $20/month AI spend cap.
- Repo: DoriFussmann/unslop (private). Merge to main = production deploy.
- Live runs (Board Meeting): 23 model calls, about 80s. Clean file: 6 flags one-shot, 0 team. File with gaps (current): 8 flags one-shot, 0 team.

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
Server-side, single user, by env vars `AUTH_EMAIL`, `AUTH_PASSWORD_SHA256` (hex), `AUTH_SECRET`. All three were set on 30 Dec 2026 (one user, the partner). If any is removed the site falls back to open preview: the sign-in screen shows "Enter the demo" and `/api/run` accepts anyone. Spend is bounded by the AI Gateway budget on the project.

## Open work
- Run and check the other three presets live (only Board Meeting has been run end to end).
- Independent review of `api/` before the link goes to the partner.
- Final product name.

## Known quirks
- Both models reason before answering; `reasoning_effort: low` and large output limits keep answers from being cut off.
- A run is about 25 model calls. Steps are driven from the browser; closing the tab stops the run.
- A second audit that still fails is accepted with the failing lines struck out at assembly.
