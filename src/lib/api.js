const KEY = "stoptheslop.session";

export const session = {
  get() {
    try {
      return JSON.parse(sessionStorage.getItem(KEY) || "null");
    } catch {
      return null;
    }
  },
  set(v) {
    try {
      v ? sessionStorage.setItem(KEY, JSON.stringify(v)) : sessionStorage.removeItem(KEY);
    } catch {
      /* storage unavailable: the session lasts until reload */
    }
  },
};

const MOCK = import.meta.env.DEV && import.meta.env.VITE_MOCK === "1";

async function json(r) {
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error(j.error || `Request failed (${r.status})`);
    e.status = r.status;
    throw e;
  }
  return j;
}

export async function loginStatus() {
  if (MOCK) return { configured: false };
  return json(await fetch("/api/login"));
}

export async function login(email, password) {
  return json(
    await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })
  );
}

export async function runStep(step, body, token) {
  if (MOCK) return (await import("./mock.js")).mockStep(step, body);
  return json(
    await fetch("/api/run", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ step, ...body }),
    })
  );
}
