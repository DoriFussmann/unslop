# Decisions

## 2026-12-30: first build
- **Live AI, presets only** (CEO). No typed tasks.
- **Name "Unslop"** (Claude; CEO said to make one up). Easy to change: `Logo` in `src/components/Bits.jsx`, `index.html`.
- **Vercel AI Gateway with OIDC** instead of a stored provider key: no secret to manage. Alternative rejected: Anthropic key as an env var.
- **Steps driven from the browser, one call per request**, so the animation follows real progress and no function runs long. Alternative rejected: one long streaming function.
- **The slop figure is measured per run**, never fixed. A blind reviewer plus a rule-based phrase list; reported as flags per 100 words. Alternative rejected: a scripted "45%".
- **One-shot baseline uses the expert model** (Haiku 5.5), the same model the experts use, with the user's request as typed. The reviewer and Rupert use Opus 5.6.
- **Tallybird** as the sample company (already the mock company in the Hey Rupert demo).
- **Open preview until sign-in is configured**, with a spend cap on the project, so the build can be checked before credentials exist.
- **Mock sign-in became a real server-side check**: the site has a serverless function anyway, and a client-only check would leave the AI endpoint open.
