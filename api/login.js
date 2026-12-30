import { authConfigured, checkLogin, issueToken } from "./_lib/auth.js";

export default function handler(req, res) {
  if (req.method === "GET") return res.status(200).json({ configured: authConfigured() });
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!authConfigured()) return res.status(200).json({ preview: true });

  const { email, password } = req.body || {};
  if (!checkLogin(email, password)) return res.status(401).json({ error: "Invalid email or password" });
  return res.status(200).json({ token: issueToken() });
}
