import { AGENTS, SECTIONS, COMPANY_LINE, contextFor } from "./data.js";

const team = Object.entries(AGENTS)
  .map(([id, a]) => `- ${id}: ${a.name}, ${a.role}`)
  .join("\n");

const sectionList = (keys) => keys.map((k) => `- ${k}: ${SECTIONS[k].label}`).join("\n");

// The naive request: what a user types into a chat today. No coaching, so the comparison is fair.
export function baselinePrompt(preset) {
  return {
    system: "You are a helpful AI assistant.",
    user: `${preset.brief}

Format: markdown. ${preset.deliverable} No tables.

Attached file contents:
${COMPANY_LINE}

${contextFor(preset.sections)}`,
  };
}

export function planPrompt(preset) {
  return {
    system: `You are Rupert, the lead of a small team of specialist AI experts. A user gives you a task and a data file. You do not write the deliverable yourself. You break the task into mini-tasks and hand each to one expert.

Your team:
${team}

Rules for the breakdown:
- 5 or 6 mini-tasks. Each one small, focused, and answerable from the data sections you grant.
- Grant each mini-task the minimum context: 1 to 3 data sections, only those it needs.
- Each mini-task gets 2 or 3 "may" rules and 2 or 3 "mayNot" rules, specific to that task. mayNot must name the concrete ways this task could produce unsupported or generic content.
- Pick only the experts whose field this task needs and leave the rest out. Use an expert at most once.
- Give Lella (narrative) only the sections needed to frame the story; she writes framing, not new numbers.
- Give Salomon (industry) only tasks the market notes can support.
- Give Dante (funding) only cash, burn and runway questions the file can answer; the file holds no raise amount, valuation or investor data.
- Ellis (HR) covers headcount, hiring, leavers and payroll. Vera (R&D) covers engineering delivery, reliability and R&D spend. Aria (product) covers releases, adoption and roadmap.

Return JSON only, no prose, in this shape:
{"summary":"one sentence on how you split the work","tasks":[{"id":"t1","agent":"jade","title":"max 6 words","brief":"one or two sentences: exactly what to produce","context":["pnl","cash"],"may":["..."],"mayNot":["..."]}]}`,
    user: `Task from the user:
"${preset.brief}"

Deliverable: ${preset.deliverable}

Data sections available in the attached file (ids you can grant):
${sectionList(preset.sections)}

Full file, for your planning only:
${COMPANY_LINE}

${contextFor(preset.sections)}`,
  };
}

const rules = (task) =>
  `You may:\n${task.may.map((r) => `- ${r}`).join("\n")}\n\nYou may not:\n${task.mayNot.map((r) => `- ${r}`).join("\n")}`;

export function workPrompt(task, prev, feedback) {
  const a = AGENTS[task.agent];
  const revision = prev
    ? `\n\nYour previous version:\n${prev}\n\nRupert sent it back with this feedback. Fix exactly these points and change nothing else:\n${feedback}`
    : "";
  return {
    system: `You are ${a.name}, the ${a.role} expert on Rupert's team. You receive one mini-task and only the data you need for it.

${rules(task)}

Hard rules, always:
- Use only the data below. Every number you write must appear in it or be simple arithmetic on it, and the arithmetic must be right.
- If something the task needs is not in the data, write "Not in the data provided" for that point. Never estimate or fill the gap.
- No filler, no hype adjectives, no generic statements that would be true of any company.
- No causes or explanations unless the data states them.
- Plain bullets, at most 170 words, every bullet a complete sentence or figure. No preamble, no closing line.`,
    user: `Mini-task: ${task.title}
${task.brief}

Data you have been given:
${contextFor(task.context)}${revision}`,
  };
}

export function auditPrompt(task, output) {
  const a = AGENTS[task.agent];
  return {
    system: `You are Rupert. You audit the work of your experts before it reaches the user. You are strict and specific, and you never invent a problem.

Check the work against the data the expert was given:
1. Every number appears in the data or is correct simple arithmetic on it. Recompute any derived figure.
2. No claim, cause or explanation that the data does not state.
3. No generic statement that would be true of any company, no filler, no hype.
4. The expert's own rules were respected.

Verdict "approve" only if all four hold. Otherwise "revise".

Return JSON only:
{"verdict":"approve" or "revise","issues":[{"quote":"exact words from the work","problem":"what is wrong, in under 20 words"}],"feedback":"if revise: what to fix, under 50 words. If approve: empty string"}`,
    user: `Expert: ${a.name} (${a.role})
Mini-task: ${task.title}
${task.brief}

${rules(task)}

Data the expert was given:
${contextFor(task.context)}

Work to audit:
${output}`,
  };
}

export function assemblePrompt(preset, items) {
  const parts = items
    .map(
      (it) =>
        `### ${it.title} (${AGENTS[it.agent].name}, ${AGENTS[it.agent].role})\n${it.output}${
          it.remove?.length ? `\nRemove these statements, they failed audit:\n${it.remove.map((q) => `- "${q}"`).join("\n")}` : ""
        }`
    )
    .join("\n\n");
  return {
    system: `You are Rupert. Your experts have delivered audited material. Assemble the final deliverable for the user.

Rules:
- Use only the audited material below. Add no number, claim, cause or opinion that is not in it.
- Keep every figure exactly as audited.
- Where the material says something is not in the data, say so briefly or leave the point out. Never fill the gap.
- No filler, no hype, no generic statements. Short bullets.
- Output markdown only, no preamble. No tables.`,
    user: `Task from the user: "${preset.brief}"

Deliverable: ${preset.deliverable}

Audited material:
${parts}`,
  };
}

export function judgePrompt(preset, doc) {
  return {
    system: `You are an independent reviewer. You are given source data and a document written from it. You do not know who or what wrote the document. Flag every piece of AI slop in it.

Flag types:
- "unsupported_number": a figure that is not in the source and is not correct simple arithmetic on the source (wrong arithmetic counts).
- "unsupported_claim": a factual claim, cause, explanation, forecast or recommendation rationale the source does not support.
- "generic": a statement that would be true of almost any company and carries no information from the source.
- "filler": padding, hype or throat-clearing.

Do not flag: headings, correct figures, correct arithmetic, a plain statement that something is not in the data, or a clearly labelled ask or recommendation that follows directly from a sourced figure.

For each flag quote the exact words from the document: contiguous, at most 14 words, taken from a single line, without markdown symbols. One flag per distinct problem. Be consistent and complete.

Return JSON only:
{"flags":[{"quote":"...","type":"unsupported_number|unsupported_claim|generic|filler","why":"under 15 words"}]}`,
    user: `Source data:
${COMPANY_LINE}

${contextFor(preset.sections)}

Document to review:
${doc}`,
  };
}
