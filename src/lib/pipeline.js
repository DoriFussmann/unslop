import { AGENTS, PRESETS } from "../../api/_lib/data.js";
import { runStep } from "./api.js";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const initial = {
  phase: "idle", // idle | planning | working | assembling | scoring | done | error
  preset: null,
  plan: null,
  tasks: {},
  log: [],
  baseline: null,
  final: null,
  scores: null,
  calls: 0,
  tokens: 0,
  startedAt: null,
  endedAt: null,
  error: null,
};

export function reducer(s, a) {
  switch (a.type) {
    case "reset":
      return initial;
    case "start":
      return { ...initial, phase: "planning", preset: a.preset, startedAt: Date.now() };
    case "call":
      return { ...s, calls: s.calls + 1, tokens: s.tokens + (a.usage?.in || 0) + (a.usage?.out || 0) };
    case "log":
      return { ...s, log: [...s.log, { id: s.log.length, at: Date.now(), who: a.who, text: a.text, tone: a.tone }] };
    case "plan":
      return {
        ...s,
        phase: "working",
        plan: a.plan,
        tasks: Object.fromEntries(a.plan.tasks.map((t) => [t.id, { ...t, status: "queued", rounds: [] }])),
      };
    case "task":
      return { ...s, tasks: { ...s.tasks, [a.id]: { ...s.tasks[a.id], ...a.patch } } };
    case "round":
      return { ...s, tasks: { ...s.tasks, [a.id]: { ...s.tasks[a.id], rounds: [...s.tasks[a.id].rounds, a.round] } } };
    case "phase":
      return { ...s, phase: a.phase };
    case "done":
      return { ...s, phase: "done", baseline: a.baseline, final: a.final, scores: a.scores, endedAt: Date.now() };
    case "error":
      return { ...s, phase: "error", error: a.error };
    default:
      return s;
  }
}

// Flags per 100 words, so a longer document is not penalised for its length.
export const density = (score) => (score && score.words ? (score.flags.length / score.words) * 100 : 0);

export async function run(presetId, dispatch, token, alive) {
  let failed = false;
  const d = (a) => alive() && !failed && dispatch(a);
  const log = (who, text, tone) => d({ type: "log", who, text, tone });
  const call = async (step, body = {}) => {
    // One retry: a single dropped or empty model answer should not end the run.
    for (let attempt = 1; ; attempt++) {
      try {
        const r = await runStep(step, { preset: presetId, ...body }, token);
        d({ type: "call", usage: r.usage });
        return r;
      } catch (e) {
        if (attempt === 2 || e.status === 401 || e.status === 400 || failed || !alive()) throw e;
        await sleep(800);
      }
    }
  };

  try {
    d({ type: "start", preset: presetId });
    log("user", PRESETS[presetId].brief);
    log("rupert", "Reading the brief and the attached file.");

    // The one-shot answer runs in the background: the same request, sent the usual way.
    const baselineP = call("baseline");
    baselineP.catch(() => {});

    const { plan } = await call("plan");
    d({ type: "plan", plan });
    log("rupert", plan.summary || `Split into ${plan.tasks.length} mini-tasks.`);
    await sleep(1200);

    const items = await Promise.all(
      plan.tasks.map(async (t, i) => {
        await sleep(i * 380);
        const name = AGENTS[t.agent].name;
        log("rupert", `→ ${name}: ${t.title}`);
        let prev = null;
        let feedback = "";
        let output = "";
        let audit = null;
        for (let round = 1; round <= 2; round++) {
          d({ type: "task", id: t.id, patch: { status: round === 1 ? "working" : "revising" } });
          output = (await call("work", { task: t, prev, feedback })).text;
          d({ type: "task", id: t.id, patch: { status: "audit", output } });
          audit = (await call("audit", { task: t, output })).audit;
          d({ type: "round", id: t.id, round: { output, audit } });
          if (audit.verdict === "approve") break;
          if (round === 1) {
            log("rupert", `Sent back to ${name}: ${audit.feedback || audit.issues[0]?.problem || "does not pass audit"}`, "warn");
            d({ type: "task", id: t.id, patch: { status: "returned", feedback: audit.feedback } });
            await sleep(1300);
            prev = output;
            feedback = audit.feedback || audit.issues.map((x) => `"${x.quote}": ${x.problem}`).join("; ");
          }
        }
        const clean = audit.verdict === "approve";
        const remove = clean ? [] : audit.issues.map((x) => x.quote).filter(Boolean);
        d({ type: "task", id: t.id, patch: { status: clean ? "approved" : "trimmed" } });
        log("rupert", clean ? `Approved ${name}'s work.` : `Accepted ${name}'s work with ${remove.length === 1 ? "1 line" : `${remove.length || "some"} lines`} struck out.`, clean ? "ok" : "warn");
        return { agent: t.agent, title: t.title, output, remove };
      })
    );

    d({ type: "phase", phase: "assembling" });
    log("rupert", "Assembling the deliverable from audited material only.");
    const final = (await call("assemble", { items })).text;
    const baseline = (await baselineP).text;

    d({ type: "phase", phase: "scoring" });
    log("rupert", "Sending both versions to a blind review against the source file.");
    const [b, f] = await Promise.all([call("score", { doc: baseline }), call("score", { doc: final })]);
    log("rupert", "Done. Here is what came out.", "ok");
    d({ type: "done", baseline, final, scores: { baseline: b.score, final: f.score } });
  } catch (e) {
    d({ type: "error", error: e.message || "Something went wrong." });
    failed = true;
  }
}
