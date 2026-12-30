// Single-user sign-in. Configured by three env vars: AUTH_EMAIL, AUTH_PASSWORD_SHA256
// (hex SHA-256 of the password) and AUTH_SECRET. Until all three are set the site runs
// in open preview: no sign-in, spend bounded by the AI Gateway budget on the project.
import crypto from "node:crypto";

const DAY = 24 * 3600 * 1000;

export const authConfigured = () =>
  Boolean(process.env.AUTH_EMAIL && process.env.AUTH_PASSWORD_SHA256 && process.env.AUTH_SECRET);

const hmac = (s) => crypto.createHmac("sha256", process.env.AUTH_SECRET).update(s).digest("hex");

const same = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

export function checkLogin(email, password) {
  const hash = crypto.createHash("sha256").update(String(password || "")).digest("hex");
  const okEmail = same(String(email || "").trim().toLowerCase(), process.env.AUTH_EMAIL.trim().toLowerCase());
  const okPass = same(hash, process.env.AUTH_PASSWORD_SHA256.trim().toLowerCase());
  return okEmail && okPass;
}

export function issueToken() {
  const exp = String(Date.now() + DAY);
  return `${exp}.${hmac(exp)}`;
}

export function tokenValid(token) {
  const [exp, sig] = String(token || "").split(".");
  if (!exp || !sig || !/^\d+$/.test(exp)) return false;
  return Number(exp) > Date.now() && same(sig, hmac(exp));
}

// True when the request may spend: open preview, or a valid session token.
export function allowed(req) {
  if (!authConfigured()) return true;
  const h = req.headers.authorization || "";
  return tokenValid(h.startsWith("Bearer ") ? h.slice(7) : "");
}
