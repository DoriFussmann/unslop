import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, X, EyeOff, CornerUpLeft, ShieldCheck, Scissors } from "lucide-react";
import { AGENTS, PRESETS, SECTIONS } from "../../api/_lib/data.js";
import { Avatar, RupertOrb } from "./Bits.jsx";

const STEPS = [
  ["planning", "Break down"],
  ["working", "Delegate and audit"],
  ["assembling", "Assemble"],
  ["scoring", "Measure"],
];

function Stepper({ phase }) {
  const at = STEPS.findIndex(([p]) => p === phase);
  return (
    <div className="flex items-center gap-2 text-[12px]">
      {STEPS.map(([p, label], i) => (
        <React.Fragment key={p}>
          <div className={`flex items-center gap-2 ${i === at ? "text-ink" : i < at ? "text-ink/50" : "text-ink/30"}`}>
            <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] transition ${i < at ? "bg-emerald-500 text-white" : i === at ? "bg-primary text-white" : "border border-line bg-white"}`}>
              {i < at ? <Check className="h-3 w-3" /> : i + 1}
            </span>
            <span className="hidden sm:inline">{label}</span>
          </div>
          {i < STEPS.length - 1 && (
            <div className="h-px w-6 bg-line sm:w-10">
              <motion.div className="h-px bg-primary" initial={false} animate={{ width: i < at ? "100%" : "0%" }} />
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

const THINKING = ["Reading the brief and the file", "Finding the smallest useful tasks", "Deciding who needs to see what", "Writing the rules for each expert"];

function Planning({ preset }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % THINKING.length), 2200);
    return () => clearInterval(id);
  }, []);
  const agents = Object.entries(AGENTS);
  return (
    <div className="flex flex-col items-center px-6 pb-16 pt-10">
      <motion.div initial={{ scale: 1.04, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-xl rounded-lg border border-line bg-white p-4 text-[13px] leading-relaxed shadow-sm">
        <div className="mb-1 text-[11px] uppercase tracking-wider text-mute">The task</div>“{preset.brief}”
      </motion.div>

      {/* The brief splitting into fragments that travel to Rupert */}
      <div className="relative h-16 w-full max-w-xl">
        {[...Array(7)].map((_, k) => (
          <motion.span
            key={k}
            className="absolute top-0 h-1.5 rounded-full bg-primary/50"
            style={{ left: `${8 + k * 13}%`, width: 14 + (k % 3) * 10 }}
            animate={{ y: [0, 56], x: [0, (3 - k) * 26], opacity: [0, 1, 0], scaleX: [1, 0.4] }}
            transition={{ repeat: Infinity, duration: 1.6, delay: k * 0.17, ease: "easeIn" }}
          />
        ))}
      </div>

      <div className="relative flex h-56 w-56 items-center justify-center">
        <motion.div className="absolute inset-0" animate={{ rotate: 360 }} transition={{ repeat: Infinity, ease: "linear", duration: 14 }}>
          {agents.map(([id, a], k) => {
            const ang = (k / agents.length) * Math.PI * 2;
            return (
              <motion.div
                key={id}
                className="absolute left-1/2 top-1/2"
                style={{ x: Math.cos(ang) * 98 - 14, y: Math.sin(ang) * 98 - 14 }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: [0.35, 1, 0.35], scale: 1 }}
                transition={{ opacity: { repeat: Infinity, duration: 2.4, delay: k * 0.4 }, scale: { delay: 0.2 + k * 0.08 } }}
              >
                <motion.div animate={{ rotate: -360 }} transition={{ repeat: Infinity, ease: "linear", duration: 14 }}>
                  <Avatar agent={id} />
                </motion.div>
              </motion.div>
            );
          })}
        </motion.div>
        <RupertOrb size={104} active dark />
      </div>

      <div className="mt-4 h-6 text-[13.5px] text-ink/70">
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
            {THINKING[i]}…
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

const STATUS = {
  queued: { label: "Queued", cls: "bg-ink/5 text-ink/50" },
  working: { label: "Working", cls: "bg-primary/10 text-primary" },
  audit: { label: "Rupert auditing", cls: "bg-primary/10 text-primary" },
  returned: { label: "Sent back", cls: "bg-amber-100 text-amber-700" },
  revising: { label: "Revising", cls: "bg-amber-100 text-amber-700" },
  approved: { label: "Approved", cls: "bg-emerald-100 text-emerald-700" },
  trimmed: { label: "Accepted, lines struck", cls: "bg-amber-100 text-amber-700" },
};

function TaskCard({ t, index, hiddenCount, dim }) {
  const a = AGENTS[t.agent];
  const st = STATUS[t.status];
  const active = t.status === "working" || t.status === "revising";
  const done = t.status === "approved" || t.status === "trimmed";
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -40, scale: 0.6, rotate: (index % 2 ? 1 : -1) * 5 }}
      animate={{ opacity: dim ? 0.45 : 1, y: 0, scale: dim ? 0.97 : 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 220, damping: 22, delay: dim ? 0 : index * 0.11 }}
      className={`relative overflow-hidden rounded-lg border bg-white p-4 ${t.status === "audit" ? "scan border-primary/40" : done ? "border-emerald-200" : t.status === "returned" ? "border-amber-300" : "border-line"}`}
    >
      <div className="absolute inset-x-0 top-0 h-0.5" style={{ background: a.color }} />
      <div className="flex items-center gap-2.5">
        <Avatar agent={t.agent} />
        <div className="min-w-0 flex-1 leading-tight">
          <div className="text-[13px]">{a.name}</div>
          <div className="text-[11px] text-mute">{a.role}</div>
        </div>
        <AnimatePresence mode="wait">
          <motion.span key={t.status} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] ${st.cls}`}>
            {t.status === "approved" && <ShieldCheck className="h-3 w-3" />}
            {t.status === "returned" && <CornerUpLeft className="h-3 w-3" />}
            {t.status === "trimmed" && <Scissors className="h-3 w-3" />}
            {st.label}
          </motion.span>
        </AnimatePresence>
      </div>

      <div className="mt-3 text-[13.5px] font-medium leading-snug">{t.title}</div>
      <div className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-mute">{t.brief}</div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] text-mute">Sees only</span>
        {t.context.map((k) => (
          <span key={k} className="rounded border border-line bg-ink/[.03] px-1.5 py-0.5 text-[11px] text-ink/70">{SECTIONS[k].label}</span>
        ))}
        {hiddenCount > 0 && (
          <span className="inline-flex items-center gap-1 text-[11px] text-ink/35"><EyeOff className="h-3 w-3" /> {hiddenCount} hidden</span>
        )}
      </div>

      <div className="mt-3 space-y-1 text-[11.5px] leading-snug">
        {t.may.slice(0, 2).map((r, k) => (
          <div key={`m${k}`} className="flex gap-1.5 text-ink/65"><Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" /><span className="line-clamp-1">{r}</span></div>
        ))}
        {t.mayNot.slice(0, 2).map((r, k) => (
          <div key={`n${k}`} className="flex gap-1.5 text-ink/65"><X className="mt-0.5 h-3 w-3 shrink-0 text-red-500" /><span className="line-clamp-1">{r}</span></div>
        ))}
      </div>

      <div className="mt-3 min-h-[26px]">
        <AnimatePresence mode="wait">
          {t.status === "returned" ? (
            <motion.div key="fb" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-md bg-amber-50 p-2 text-[11.5px] leading-snug text-amber-800">
              <span className="font-medium">Rupert:</span> {t.feedback || "Does not pass audit."}
            </motion.div>
          ) : done ? (
            <motion.div key="ok" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 400, damping: 14 }} className="flex items-center gap-1.5 text-[11.5px] text-emerald-700">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white"><Check className="h-2.5 w-2.5" /></span>
              {t.rounds.length > 1 ? "Passed audit after one revision" : "Passed audit first time"}
            </motion.div>
          ) : (
            <motion.div key="bar" exit={{ opacity: 0 }} className={`h-1 rounded-full bg-ink/[.06] ${active || t.status === "audit" ? "sweep" : ""}`} style={{ "--sweep": t.status === "audit" ? "rgba(49,87,254,.6)" : a.color }} />
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function Overlay({ phase }) {
  const scoring = phase === "scoring";
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pointer-events-none sticky bottom-0 z-10 flex justify-center px-6 pb-8 pt-4">
      <motion.div initial={{ y: 30, scale: 0.9 }} animate={{ y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 20 }} className="w-full max-w-md rounded-xl border border-line bg-white/95 p-5 shadow-xl backdrop-blur">
        <div className="flex items-center gap-4">
          <RupertOrb size={56} active dark />
          <div>
            <div className="text-[14px]">{scoring ? "Blind review of both versions" : "Assembling from audited material only"}</div>
            <div className="text-[12px] text-mute">{scoring ? "Every claim is checked against the source file." : "No new numbers or claims are added at this step."}</div>
          </div>
        </div>
        {scoring ? (
          <div className="mt-4 grid grid-cols-2 gap-3">
            {["One-shot answer", "Rupert's team"].map((l) => (
              <div key={l} className="scan relative overflow-hidden rounded-md border border-line p-3">
                <div className="mb-2 text-[11px] text-mute">{l}</div>
                {[90, 70, 82, 55].map((w, k) => <div key={k} className="mb-1.5 h-1.5 rounded-full bg-ink/10" style={{ width: `${w}%` }} />)}
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 space-y-1.5">
            {[100, 86, 94, 72].map((w, k) => (
              <motion.div key={k} className="h-1.5 rounded-full bg-primary/25" initial={{ width: 0 }} animate={{ width: `${w}%` }} transition={{ repeat: Infinity, repeatType: "reverse", duration: 1.4, delay: k * 0.18 }} />
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

export default function Stage({ s }) {
  const preset = PRESETS[s.preset];
  const tasks = Object.values(s.tasks);
  const late = s.phase === "assembling" || s.phase === "scoring";
  return (
    <div className="flex min-h-full flex-col">
      <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-line bg-[#fafafa]/90 px-6 py-3 backdrop-blur">
        <div className="truncate text-[13px]">{preset.title}</div>
        <Stepper phase={s.phase} />
      </div>

      {s.phase === "planning" ? (
        <Planning preset={preset} />
      ) : (
        <>
          <div className="grid flex-1 content-start gap-3 p-6 sm:grid-cols-2 xl:grid-cols-3">
            {tasks.map((t, i) => (
              <TaskCard key={t.id} t={t} index={i} dim={late} hiddenCount={preset.sections.length - t.context.length} />
            ))}
          </div>
          {late && <Overlay phase={s.phase} />}
        </>
      )}
    </div>
  );
}
