// One call to Vercel AI Gateway. On Vercel the function authenticates with the
// deployment's OIDC token (no stored key). AI_GATEWAY_API_KEY works anywhere else.

const GATEWAY = "https://ai-gateway.vercel.sh/v1/chat/completions";

export const MODELS = {
  rupert: process.env.MODEL_RUPERT || "anthropic/claude-opus-5.6",
  expert: process.env.MODEL_EXPERT || "anthropic/claude-haiku-5.5",
};

export async function chat(req, { model, system, user, maxTokens = 1200 }) {
  const key =
    process.env.AI_GATEWAY_API_KEY ||
    req.headers["x-vercel-oidc-token"] ||
    process.env.VERCEL_OIDC_TOKEN;
  if (!key) throw new Error("AI Gateway credentials are not available in this environment.");

  const r = await fetch(GATEWAY, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      temperature: 0.2,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  const raw = await r.text();
  if (!r.ok) throw new Error(`AI Gateway ${r.status}: ${raw.slice(0, 300)}`);
  const j = JSON.parse(raw);
  const text = j.choices?.[0]?.message?.content;
  if (typeof text !== "string" || !text.trim()) throw new Error("The model returned no text.");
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
