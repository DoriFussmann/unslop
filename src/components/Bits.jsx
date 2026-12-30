import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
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
      <motion.img
        src="/team/rupert.png"
        alt="Rupert"
        className="absolute rounded-full bg-[#d9d5cc] object-cover object-top ring-2 ring-primary"
        style={{ inset: size * 0.2, width: size * 0.6, height: size * 0.6 }}
        animate={active ? { scale: [1, 1.06, 1] } : { scale: 1 }}
        transition={active ? { repeat: Infinity, duration: 1.8 } : { duration: 0.3 }}
      />
    </div>
  );
}

// Experts with a portrait in /public/team. The others fall back to an initial.
const PHOTOS = new Set(["jade", "aria", "gideon", "salomon", "leo", "dante", "ellis", "vera"]);

export function Avatar({ agent, size = 28 }) {
  const a = AGENTS[agent];
  return PHOTOS.has(agent) ? (
    <img
      src={`/team/${agent}.png`}
      alt={a.name}
      className="shrink-0 rounded-full bg-[#d9d5cc] object-cover object-top"
      style={{ width: size, height: size, boxShadow: `0 0 0 2px ${a.color}` }}
    />
  ) : (
    <div className="flex shrink-0 items-center justify-center rounded-full text-white" style={{ width: size, height: size, background: a.color, fontSize: size * 0.42, boxShadow: `0 0 0 2px ${a.color}` }}>
      {a.name[0]}
    </div>
  );
}

const SMALL = new Set(["a", "an", "and", "the", "of", "to", "in", "on", "for", "with", "per", "or", "at", "by", "from", "vs", "as"]);
export const titleCase = (t = "") =>
  t
    .split(" ")
    .map((w, i) => (i > 0 && SMALL.has(w.toLowerCase()) ? w.toLowerCase() : /^[a-z]/.test(w) ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ");

// A panel that opens on click, so long content stays out of the way.
export function Collapse({ title, meta, defaultOpen = false, children, className = "" }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={`rounded-md border border-line bg-white ${className}`}>
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center gap-3 px-4 py-3 text-left">
        <div className="min-w-0 flex-1 text-[13px] font-medium text-ink">{title}</div>
        {meta}
        <ChevronDown className={`h-4 w-4 shrink-0 text-mute transition ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="border-t border-line px-4 py-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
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

  const hitsIn = (sec) => {
    const body = [sec.title || "", ...sec.lines].join("\n").toLowerCase();
    return flags.filter((f) => f.quote && body.includes(f.quote.toLowerCase())).length;
  };

  return (
    <div className={compact ? "space-y-2" : "grid items-start gap-2 lg:grid-cols-2"}>
      {sections.map((s, i) => {
        const n = hitsIn(s);
        return (
          <Collapse
            key={i}
            defaultOpen={i === 0}
            title={mark(titleCase(s.title || "Opening"), flags)}
            meta={n > 0 && <span className="shrink-0 rounded-full bg-red-50 px-2 py-0.5 text-[11px] text-red-700">{n} flagged</span>}
          >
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
          </Collapse>
        );
      })}
    </div>
  );
}
