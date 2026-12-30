import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { AGENTS } from "../../api/_lib/data.js";

export const BRAND = "Stop The Slop";

export function Logo({ light }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-base text-white">S</div>
      <span className={`text-xl tracking-tight ${light ? "text-white" : "text-ink"}`}>{BRAND}</span>
    </div>
  );
}

// Rupert: a core with two rings that turn while he is busy.
export function RupertOrb({ size = 56, active, dark }) {
  const ring = dark ? "rgba(49,87,254,.35)" : "rgba(255,255,255,.35)";
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      {[0, 1].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{ inset: i * (size * 0.11), border: `1px ${i ? "solid" : "dashed"} ${ring}` }}
          animate={active ? { rotate: i ? -360 : 360 } : { rotate: 0 }}
          transition={active ? { repeat: Infinity, ease: "linear", duration: i ? 7 : 11 } : { duration: 0.4 }}
        />
      ))}
      <motion.div
        className="absolute flex items-center justify-center rounded-full bg-primary text-white"
        style={{ inset: size * 0.24, fontSize: size * 0.24 }}
        animate={active ? { scale: [1, 1.08, 1] } : { scale: 1 }}
        transition={active ? { repeat: Infinity, duration: 1.8 } : { duration: 0.3 }}
      >
        R
      </motion.div>
    </div>
  );
}

export function Avatar({ agent, size = 28 }) {
  const a = AGENTS[agent];
  return (
    <div className="flex shrink-0 items-center justify-center rounded-full text-white" style={{ width: size, height: size, background: a.color, fontSize: size * 0.42 }}>
      {a.name[0]}
    </div>
  );
}

export function CountUp({ value, decimals = 0, duration = 1400, suffix = "" }) {
  const [v, setV] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setV(a + (value - a) * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
      else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return (
    <span className="tabular-nums">
      {v.toFixed(decimals)}
      {suffix}
    </span>
  );
}

export const FLAG = {
  unsupported_number: { label: "Number not in the source", bg: "#fee2e2", fg: "#b91c1c" },
  unsupported_claim: { label: "Claim not in the source", bg: "#ffedd5", fg: "#c2410c" },
  generic: { label: "Generic statement", bg: "#fef9c3", fg: "#a16207" },
  filler: { label: "Filler or hype", bg: "#ede9fe", fg: "#6d28d9" },
};

const strip = (s) => s.replace(/\*\*|__|`/g, "");

// Wrap every flagged quote found in a line.
function mark(text, flags) {
  const low = text.toLowerCase();
  const hits = [];
  for (const f of flags) {
    const q = f.quote.toLowerCase();
    const i = q ? low.indexOf(q) : -1;
    if (i !== -1 && !hits.some((h) => i < h.end && i + q.length > h.start)) hits.push({ start: i, end: i + q.length, f });
  }
  if (!hits.length) return text;
  hits.sort((a, b) => a.start - b.start);
  const out = [];
  let at = 0;
  hits.forEach((h, k) => {
    out.push(text.slice(at, h.start));
    out.push(
      <mark key={k} title={`${FLAG[h.f.type].label}: ${h.f.why}`} className="rounded px-0.5" style={{ background: FLAG[h.f.type].bg, color: FLAG[h.f.type].fg }}>
        {text.slice(h.start, h.end)}
      </mark>
    );
    at = h.end;
  });
  out.push(text.slice(at));
  return out;
}

// Small markdown view: headings become cards, the rest bullets and paragraphs.
export function Doc({ text, flags = [], compact }) {
  const sections = [];
  let cur = { title: null, lines: [] };
  for (const raw of (text || "").split("\n")) {
    const line = strip(raw).trim();
    if (!line || /^-{3,}$/.test(line)) continue;
    const h = line.match(/^#{1,3}\s+(.*)$/);
    if (h) {
      if (cur.title || cur.lines.length) sections.push(cur);
      cur = { title: h[1], lines: [] };
    } else cur.lines.push(line);
  }
  if (cur.title || cur.lines.length) sections.push(cur);

  return (
    <div className={compact ? "space-y-2" : "grid gap-3 lg:grid-cols-2"}>
      {sections.map((s, i) => (
        <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.05, 0.5) }} className="rounded-md border border-line bg-white p-4">
          {s.title && <div className="mb-2 text-[13px] font-medium text-ink">{mark(s.title, flags)}</div>}
          <div className="space-y-1.5 text-[12.5px] leading-relaxed text-ink/80">
            {s.lines.map((l, k) => {
              const b = l.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/);
              return b ? (
                <div key={k} className="flex gap-2">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-ink/40" />
                  <span>{mark(b[1], flags)}</span>
                </div>
              ) : (
                <p key={k}>{mark(l, flags)}</p>
              );
            })}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
