import React, { useEffect, useReducer, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Presentation, Mail, Users, PieChart, Paperclip, ArrowRight, LogOut, ChevronDown, RotateCcw, AlertTriangle } from "lucide-react";
import { ATTACHMENT, COMPANY_LINE, PRESETS, SECTIONS } from "../../api/_lib/data.js";
import { initial, reducer, run } from "../lib/pipeline.js";
import { Logo, RupertOrb, titleCase } from "./Bits.jsx";
import Stage from "./Stage.jsx";
import Result from "./Result.jsx";

const ICONS = { board: Presentation, investor: Mail, hr: Users, opex: PieChart };

const PHASE_LABEL = {
  planning: "Breaking the Task Down",
  working: "Experts at Work, Rupert Auditing",
  assembling: "Assembling the Deliverable",
  scoring: "Measuring Both Versions",
  done: "Finished",
  error: "Stopped",
};

function useElapsed(s) {
  const [, tick] = useState(0);
  const running = s.startedAt && !s.endedAt && s.phase !== "error";
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => tick((n) => n + 1), 500);
    return () => clearInterval(id);
  }, [running]);
  return s.startedAt ? Math.round(((s.endedAt || Date.now()) - s.startedAt) / 1000) : 0;
}

function Log({ log }) {
  const end = useRef(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [log.length]);
  return (
    <div className="scroll-thin min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-2">
      <AnimatePresence initial={false}>
        {log.map((l) => (
          <motion.div key={l.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="text-[12.5px] leading-relaxed">
            {l.who === "user" ? (
              <div className="rounded-md bg-white/10 p-3 text-white/90">
                <div className="mb-1 text-[11px] uppercase tracking-wider text-white/40">You</div>
                {l.text}
              </div>
            ) : (
              <div className="flex gap-2">
                <span className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${l.tone === "warn" ? "bg-amber-300" : l.tone === "ok" ? "bg-emerald-300" : "bg-white/40"}`} />
                <span className={l.tone === "warn" ? "text-amber-100" : "text-white/75"}>{l.text}</span>
              </div>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
      <div ref={end} />
    </div>
  );
}

function Side({ s, elapsed, onSignOut }) {
  const busy = !["idle", "done", "error"].includes(s.phase);
  return (
    <aside className="blueprint flex w-full shrink-0 flex-col text-white md:h-screen md:w-[34%] md:min-w-[320px] md:max-w-[460px]">
      <div className="relative z-10 flex items-center justify-between px-8 pt-8">
        <Logo light />
        <button onClick={onSignOut} className="flex items-center gap-1.5 text-[12px] text-white/50 transition hover:text-white">
          <LogOut className="h-3.5 w-3.5" /> Sign out
        </button>
      </div>

      {s.phase === "idle" ? (
        <div className="relative z-10 flex flex-1 flex-col justify-end px-8 pb-10 pt-8">
          <RupertOrb size={88} active />
          <h1 className="mt-8 text-3xl font-light leading-tight tracking-tight">
            Hand Rupert a Task.
            <span className="block text-white/60">Watch How It Gets Done.</span>
          </h1>
          <ol className="mt-8 space-y-3 text-[12.5px] text-white/70">
            {["Rupert splits the task into small mini-tasks.", "Each expert sees only the data their mini-task needs.", "Rupert audits every answer and sends weak work back.", "Both versions are scored blind against the source."].map((t, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/25 text-[11px] text-white/60">{i + 1}</span>
                {t}
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <div className="relative z-10 flex min-h-0 flex-1 flex-col px-8 pb-6 pt-7">
          <div className="mb-5 flex items-center gap-4">
            <RupertOrb size={64} active={busy} />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-white/40">Rupert</div>
              <div className={`text-[14px] ${busy ? "caret" : ""}`}>{PHASE_LABEL[s.phase]}</div>
            </div>
          </div>
          <div className="flex max-h-56 min-h-0 flex-1 flex-col md:max-h-none">
            <Log log={s.log} />
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-4 text-[11px] text-white/40">
            <div><div className="text-[15px] tabular-nums text-white/90">{s.calls}</div>model calls</div>
            <div><div className="text-[15px] tabular-nums text-white/90">{(s.tokens / 1000).toFixed(1)}k</div>tokens</div>
            <div><div className="text-[15px] tabular-nums text-white/90">{elapsed}s</div>elapsed</div>
          </div>
        </div>
      )}
    </aside>
  );
}

function Picker({ onRun }) {
  const [sel, setSel] = useState("board");
  const [open, setOpen] = useState(false);
  const p = PRESETS[sel];
  return (
    <motion.div key="picker" exit={{ opacity: 0, y: -12 }} className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-center px-6 py-10">
      <div className="text-[11px] uppercase tracking-wider text-mute">New Task</div>
      <h2 className="mb-6 mt-1 text-2xl font-light tracking-tight">What Do You Need?</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {Object.entries(PRESETS).map(([id, x], i) => {
          const Icon = ICONS[id];
          const on = id === sel;
          return (
            <motion.button
              key={id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              whileHover={{ y: -2 }}
              onClick={() => setSel(id)}
              className={`relative rounded-lg border bg-white p-4 text-left transition ${on ? "border-primary shadow-[0_0_0_3px_rgba(49,87,254,.12)]" : "border-line hover:border-ink/25"}`}
            >
              <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-md ${on ? "bg-primary text-white" : "bg-ink/5 text-ink/60"}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="text-[14px]">{x.title}</div>
              <div className="text-[12.5px] text-mute">{titleCase(x.sub)}</div>
            </motion.button>
          );
        })}
      </div>

      <motion.div layout className="mt-4 rounded-lg border border-line bg-white p-4">
        <div className="text-[11px] uppercase tracking-wider text-mute">The Request, as You Would Type It</div>
        <AnimatePresence mode="wait">
          <motion.p key={sel} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-1.5 text-[13.5px] leading-relaxed">
            “{p.brief}”
          </motion.p>
        </AnimatePresence>
        <button onClick={() => setOpen((o) => !o)} className="mt-3 inline-flex items-center gap-2 rounded-md border border-line bg-ink/[.03] px-2.5 py-1.5 text-[12px] text-ink/70 hover:bg-ink/[.06]">
          <Paperclip className="h-3.5 w-3.5" /> {ATTACHMENT}
          <ChevronDown className={`h-3.5 w-3.5 transition ${open ? "rotate-180" : ""}`} />
        </button>
        <AnimatePresence>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="scroll-thin mt-3 max-h-64 overflow-y-auto rounded-md bg-ink/[.03] p-3 font-mono text-[11px] leading-relaxed text-ink/70">
                <div className="mb-2 font-sans text-[12px] text-mute">{COMPANY_LINE} All figures are invented for this demo.</div>
                {p.sections.map((k) => (
                  <pre key={k} className="mb-3 whitespace-pre-wrap">{SECTIONS[k].text}</pre>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="mt-5 flex items-center justify-between gap-4">
        <p className="text-[12px] text-mute">Runs live. About a minute and a half.</p>
        <motion.button whileTap={{ scale: 0.97 }} onClick={() => onRun(sel)} className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 text-[13px] text-white transition hover:brightness-110">
          Hand It to Rupert <ArrowRight className="h-4 w-4" />
        </motion.button>
      </div>
    </motion.div>
  );
}

export default function Workspace({ auth, onSignOut }) {
  const [s, dispatch] = useReducer(reducer, initial);
  const runId = useRef(0);
  const elapsed = useElapsed(s);

  useEffect(() => () => { runId.current += 1; }, []);

  const start = (preset) => {
    const id = ++runId.current;
    run(preset, dispatch, auth.token, () => runId.current === id);
  };
  const reset = () => {
    runId.current += 1;
    dispatch({ type: "reset" });
  };

  return (
    <div className="flex min-h-screen flex-col md:h-screen md:flex-row md:overflow-hidden">
      <Side s={s} elapsed={elapsed} onSignOut={onSignOut} />
      <main className="dotgrid scroll-thin relative min-h-[70vh] flex-1 bg-[#fafafa] md:overflow-y-auto">
        <AnimatePresence mode="wait">
          {s.phase === "idle" && <Picker key="picker" onRun={start} />}
          {["planning", "working", "assembling", "scoring"].includes(s.phase) && (
            <motion.div key="stage" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.98 }} className="min-h-full">
              <Stage s={s} />
            </motion.div>
          )}
          {s.phase === "done" && (
            <motion.div key="result" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <Result s={s} elapsed={elapsed} onReset={reset} />
            </motion.div>
          )}
          {s.phase === "error" && (
            <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mx-auto flex min-h-full max-w-md flex-col items-center justify-center px-6 py-16 text-center">
              <AlertTriangle className="mb-3 h-7 w-7 text-amber-500" />
              <div className="text-[15px]">The Run Stopped</div>
              <p className="mt-1 text-[13px] text-mute">{s.error}</p>
              <button onClick={reset} className="mt-5 inline-flex h-10 items-center gap-2 rounded-md border border-line bg-white px-4 text-[13px] hover:border-ink/30">
                <RotateCcw className="h-4 w-4" /> Back to Tasks
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
