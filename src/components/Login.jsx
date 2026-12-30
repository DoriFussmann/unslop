import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, Loader2, ArrowRight } from "lucide-react";
import { AGENTS } from "../../api/_lib/data.js";
import { login, loginStatus } from "../lib/api.js";
import { BRAND, Logo, RupertOrb } from "./Bits.jsx";

function BrandSide() {
  return (
    <div className="blueprint hidden w-1/2 flex-col justify-between px-14 py-12 text-white md:flex">
      <div className="relative z-10">
        <Logo light />
      </div>
      <div className="relative z-10">
        <div className="mb-10 flex items-center gap-5">
          <RupertOrb size={76} active />
          <div className="flex -space-x-2">
            {Object.entries(AGENTS).map(([id, a], i) => (
              <motion.div
                key={id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + i * 0.09 }}
                title={`${a.name}, ${a.role}`}
                className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#2c4a6e] text-xs text-white"
                style={{ background: a.color }}
              >
                {a.name[0]}
              </motion.div>
            ))}
          </div>
        </div>
        <h1 className="mb-6 text-5xl font-light leading-tight tracking-tight">
          Same task.
          <span className="mt-2 block">Far less slop.</span>
        </h1>
        <p className="max-w-md text-[13px] leading-relaxed text-white/70">
          Rupert breaks every request into small, guarded mini-tasks, hands each to a specialist with only the context
          it needs, audits the work, and measures what comes out.
        </p>
      </div>
      <div className="relative z-10 text-[12px] text-white/40">Demo · sample company data</div>
    </div>
  );
}

export default function Login({ onSignIn }) {
  const [configured, setConfigured] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loginStatus()
      .then((s) => setConfigured(Boolean(s.configured)))
      .catch(() => setConfigured(true));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const r = await login(email, password);
      onSignIn({ email: email.trim(), token: r.token });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const field = "h-12 w-full rounded-md border border-line bg-white pl-10 pr-10 text-[13px] outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15";

  return (
    <div className="flex min-h-screen">
      <BrandSide />
      <div className="flex w-full flex-col items-center justify-center bg-white px-4 py-12 md:w-1/2">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-[420px]">
          <div className="mb-6 flex justify-center md:hidden">
            <Logo />
          </div>
          <div className="rounded-lg border border-line bg-white p-6">
            <h2 className="mb-1 text-lg">Sign in</h2>
            <p className="mb-5 text-[13px] text-mute">Access is by invitation.</p>

            {configured === false ? (
              <div>
                <div className="mb-4 rounded-md bg-amber-50 p-3 text-[13px] text-amber-800">
                  Preview: sign-in is not set up yet, so this build is open.
                </div>
                <button
                  onClick={() => onSignIn({ email: "preview", token: null })}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-primary text-[13px] text-white transition hover:brightness-110"
                >
                  Enter the demo <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                {error && <div className="rounded-md bg-red-50 p-3 text-[13px] text-red-700">{error}</div>}
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" aria-hidden="true" />
                  <input type="email" required autoFocus autoComplete="email" aria-label="Email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" aria-hidden="true" />
                  <input type={show ? "text" : "password"} required autoComplete="current-password" aria-label="Password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
                  <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-mute hover:text-ink">
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <button type="submit" disabled={loading || configured === null} className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-primary text-[13px] text-white transition hover:brightness-110 disabled:opacity-60">
                  {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</> : "Log in"}
                </button>
              </form>
            )}
          </div>
          <p className="mt-8 text-center text-xs text-mute/70">© {new Date().getFullYear()} {BRAND}</p>
        </motion.div>
      </div>
    </div>
  );
}
