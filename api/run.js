// One pipeline step per request, so the page can show real progress.
// All prompts and data live on the server; the client sends a preset id and step payloads only.
import { AGENTS, PRESETS } from "./_lib/data.js";
import { chat, chatJson, MODELS } from "./_lib/ai.js";
import { allowed } from "./_lib/auth.js";
import { baselinePrompt, planPrompt, workPrompt, auditPrompt, assemblePrompt, judgePrompt } from "./_lib/prompts.js";

const str = (v, max) => String(v ?? "").slice(0, max);
const list = (v, n, max) => (Array.isArray(v) ? v : []).slice(0, n).map((x) => str(x, max)).filter(Boolean);

function cleanTask(t, preset) {
  const agent = AGENTS[t?.agent] ? t.agent : null;
  const context = list(t?.context, 3, 20).filter((k) => preset.sections.includes(k));
  if (!agent || !context.length) throw new Error("Invalid mini-task.");
  return {
    id: str(t.id, 8),
    agent,
    title: str(t.title, 80),
    brief: str(t.brief, 400),
    context,
    may: list(t.may, 4, 200),
    mayNot: list(t.mayNot, 4, 200),
  };
}

const FILLER = [
  "it's worth noting", "it is worth noting", "it's important to note", "it is important to note", "in today's",
  "in conclusion", "moving forward", "going forward", "poised to", "well-positioned", "well positioned", "robust",
  "synerg", "game-chang", "cutting-edge", "best-in-class", "world-class", "holistic",
  "seamless", "at the end of the day", "needless to say", "exciting", "thrilled", "delighted", "testament to",
  "in summary", "strong momentum", "key takeaway",
];

const plain = (doc) => doc.replace(/[*_`#>]/g, "");
const words = (doc) => (plain(doc).match(/[A-Za-z0-9%$.,'-]+/g) || []).length;

// Stock phrases the reviewer may skip; found by rule so the count does not depend on a model.
function fillerFlags(doc, existing) {
  const out = [];
  for (const line of plain(doc).split("\n")) {
    const low = line.toLowerCase();
    for (const f of FILLER) {
      const i = low.indexOf(f);
      if (i === -1) continue;
      const quote = line.slice(Math.max(0, line.lastIndexOf(" ", i - 12) + 1), i + f.length + 24).trim();
      const covered = existing.some((e) => e.quote.toLowerCase().includes(f) || (e.type === "filler" && low.includes(e.quote.toLowerCase())));
      if (!covered && !out.some((o) => o.quote === quote)) out.push({ quote, type: "filler", why: `Stock phrase: "${f.trim()}"` });
    }
  }
  return out;
}

const TYPES = ["unsupported_number", "unsupported_claim", "generic", "filler"];

const S = (type, extra = {}) => ({ type, ...extra });
const obj = (properties) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });
const arr = (items) => ({ type: "array", items });
const SCHEMA = {
  plan: obj({
    summary: S("string"),
    tasks: arr(obj({ id: S("string"), agent: S("string", { enum: Object.keys(AGENTS) }), title: S("string"), brief: S("string"), context: arr(S("string")), may: arr(S("string")), mayNot: arr(S("string")) })),
  }),
  audit: obj({ verdict: S("string", { enum: ["approve", "revise"] }), issues: arr(obj({ quote: S("string"), problem: S("string") })), feedback: S("string") }),
  score: obj({ flags: arr(obj({ quote: S("string"), type: S("string", { enum: TYPES }), why: S("string") })) }),
};

async function step(req, name, preset, body) {
  switch (name) {
    case "baseline": {
      const r = await chat(req, { model: MODELS.expert, ...baselinePrompt(preset), maxTokens: 16000 });
      return { text: r.text, usage: r.usage };
    }
    case "plan": {
      const r = await chatJson(req, { model: MODELS.rupert, ...planPrompt(preset), maxTokens: 16000 }, SCHEMA.plan);
      const j = r.json;
      const tasks = (j.tasks || []).slice(0, 6).map((t, i) => ({ ...cleanTask(t, preset), id: `t${i + 1}` }));
      if (tasks.length < 3) throw new Error("Rupert returned too few mini-tasks.");
      return { plan: { summary: str(j.summary, 300), tasks }, usage: r.usage };
    }
    case "work": {
      const task = cleanTask(body.task, preset);
      const prev = body.prev ? str(body.prev, 3000) : null;
      const r = await chat(req, { model: MODELS.expert, ...workPrompt(task, prev, str(body.feedback, 600)), maxTokens: 12000 });
      return { text: r.text, usage: r.usage };
    }
    case "audit": {
      const task = cleanTask(body.task, preset);
      const r = await chatJson(req, { model: MODELS.rupert, ...auditPrompt(task, str(body.output, 3000)), maxTokens: 12000 }, SCHEMA.audit);
      const j = r.json;
      const issues = (Array.isArray(j.issues) ? j.issues : []).slice(0, 6).map((i) => ({ quote: str(i.quote, 200), problem: str(i.problem, 200) }));
      const verdict = j.verdict === "approve" ? "approve" : "revise";
      return { audit: { verdict, issues, feedback: str(j.feedback, 500) }, usage: r.usage };
    }
    case "assemble": {
      const items = (Array.isArray(body.items) ? body.items : []).slice(0, 6).map((it) => {
        if (!AGENTS[it?.agent]) throw new Error("Invalid item.");
        return { agent: it.agent, title: str(it.title, 80), output: str(it.output, 3000), remove: list(it.remove, 6, 200) };
      });
      if (!items.length) throw new Error("Nothing to assemble.");
      const r = await chat(req, { model: MODELS.rupert, ...assemblePrompt(preset, items), maxTokens: 16000 });
      return { text: r.text, usage: r.usage };
    }
    case "score": {
      const doc = str(body.doc, 12000);
      if (!doc.trim()) throw new Error("Nothing to score.");
      const r = await chatJson(req, { model: MODELS.rupert, ...judgePrompt(preset, doc), maxTokens: 16000 }, SCHEMA.score);
      const j = r.json;
      const judged = (Array.isArray(j.flags) ? j.flags : [])
        .slice(0, 60)
        .map((f) => ({ quote: str(f.quote, 200).replace(/[*_`#]/g, "").trim(), type: TYPES.includes(f.type) ? f.type : "unsupported_claim", why: str(f.why, 160) }))
        .filter((f) => f.quote);
      const flags = [...judged, ...fillerFlags(doc, judged)];
      return { score: { flags, words: words(doc) }, usage: r.usage };
    }
    default:
      throw new Error("Unknown step.");
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!allowed(req)) return res.status(401).json({ error: "Please sign in again." });
  const body = req.body || {};
  const preset = Object.hasOwn(PRESETS, body.preset) ? PRESETS[body.preset] : null;
  if (!preset) return res.status(400).json({ error: "Unknown task." });
  try {
    return res.status(200).json(await step(req, str(body.step, 20), preset, body));
  } catch (e) {
    console.error("run step failed", body.step, e);
    const msg = String(e.message || "");
    const plainMsg = msg.startsWith("AI Gateway") ? "The AI service refused the request. Please try again in a moment." : msg || "The step failed.";
    return res.status(502).json({ error: plainMsg });
  }
}
