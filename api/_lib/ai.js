// One call to Vercel AI Gateway. On Vercel the function authenticates with the
// deployment's OIDC token (no stored key). AI_GATEWAY_API_KEY works anywhere else.

const GATEWAY = "https://ai-gateway.vercel.sh/v1/chat/completions";

export const MODELS = {
  rupert: process.env.MODEL_RUPERT || "anthropic/claude-opus-5.6",
  expert: process.env.MODEL_EXPERT || "anthropic/claude-haiku-5.5",
};

export async function chat(req, { model, system, user, maxTokens = 1200, schema }) {
  const key =
    process.env.AI_GATEWAY_API_KEY ||
    req.headers["x-vercel-oidc-token"] ||
    process.env.VERCEL_OIDC_TOKEN;
  if (!key) throw new Error("AI Gateway credentials are not available in this environment.");

  // Reasoning models spend output tokens on thinking; keep it short so answers are quick
  // and never crowd out the text. If the gateway refuses the setting, send without it.
  const send = (effort) =>
    fetch(GATEWAY, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        max_tokens: maxTokens,
        temperature: 0.2,
        ...(effort ? { reasoning_effort: effort } : {}),
        ...(schema ? { response_format: { type: "json_schema", json_schema: { name: "result", strict: true, schema } } } : {}),
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    });
  let r = await send("low");
  if (r.status === 400) r = await send(null);
  const raw = await r.text();
  if (!r.ok) throw new Error(`AI Gateway ${r.status}: ${raw.slice(0, 300)}`);
  const j = JSON.parse(raw);
  const c = j.choices?.[0]?.message?.content;
  const text = Array.isArray(c) ? c.map((p) => p?.text || "").join("") : c;
  const cut = j.choices?.[0]?.finish_reason === "length";
  if (cut) console.warn("model output hit the token limit", model, j.usage);
  if (typeof text !== "string" || !text.trim()) throw new Error("The model returned no text.");
  if (cut) throw new Error("The model's answer was cut short.");
  return {
    text: text.trim(),
    usage: { in: j.usage?.prompt_tokens || 0, out: j.usage?.completion_tokens || 0 },
  };
}

// Models are asked for JSON only; this tolerates a code fence or a stray sentence around it.
export function parseJson(text) {
  const a = text.indexOf("{");
  const b = text.lastIndexOf("}");
  if (a === -1 || b <= a) throw new Error("The model did not return JSON.");
  return JSON.parse(text.slice(a, b + 1));
}

// A JSON answer, constrained by a schema. If the schema is refused or the answer does
// not parse, ask once more without the constraint before giving up.
export async function chatJson(req, opts, schema) {
  let usage = { in: 0, out: 0 };
  for (const withSchema of [true, false]) {
    try {
      const r = await chat(req, { ...opts, schema: withSchema ? schema : undefined });
      usage = { in: usage.in + r.usage.in, out: usage.out + r.usage.out };
      return { json: parseJson(r.text), usage };
    } catch (e) {
      console.warn("json step failed", withSchema ? "with schema" : "without schema", e.message);
      if (!withSchema) throw new Error("The model's answer could not be read. Please run the task again.");
    }
  }
}
