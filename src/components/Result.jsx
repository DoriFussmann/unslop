import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, RotateCcw, ShieldCheck, CornerUpLeft, Check, X, Scissors } from "lucide-react";
import { AGENTS, PRESETS, SECTIONS } from "../../api/_lib/data.js";
import { density } from "../lib/pipeline.js";
import { Avatar, Collapse, CountUp, Doc, FLAG, titleCase } from "./Bits.jsx";

function Legend({ flags }) {
  const counts = {};
  flags.forEach((f) => (counts[f.type] = (counts[f.type] || 0) + 1));
  return (
    <div className="flex flex-wrap gap-1.5">
      {Object.entries(FLAG).map(([k, v]) => (
        <span key={k} className="rounded px-1.5 py-0.5 text-[11px]" style={{ background: v.bg, color: v.fg, opacity: counts[k] ? 1 : 0.4 }}>
          {v.label}: {counts[k] || 0}
        </span>
      ))}
    </div>
  );
}

function Column({ title, sub, text, score, tone }) {
  return (
    <div className="min-w-0">
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <div className="text-[13.5px] font-medium">{title}</div>
        <div className={`text-[12px] tabular-nums ${tone}`}>{score.flags.length} {score.flags.length === 1 ? "flag" : "flags"} · {score.words} words</div>
      </div>
      <div className="mb-2 text-[12px] text-mute">{sub}</div>
      <div className="mb-3"><Legend flags={score.flags} /></div>
      <Doc text={text} flags={score.flags} compact />
    </div>
  );
}

function Trail({ tasks, preset }) {
  return (
    <div className="space-y-2">
      {tasks.map((t) => {
        const a = AGENTS[t.agent];
        const revised = t.rounds.length > 1;
        const trimmed = t.status === "trimmed";
        return (
          <Collapse
            key={t.id}
            title={
              <div className="flex items-center gap-3">
                <Avatar agent={t.agent} size={36} />
                <div className="min-w-0">
                  <div className="truncate">{titleCase(t.title)}</div>
                  <div className="text-[11.5px] font-normal text-mute">{a.name} · {a.role}</div>
                </div>
              </div>
            }
            meta={
              <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] ${trimmed || revised ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>
                {trimmed ? <Scissors className="h-3 w-3" /> : revised ? <CornerUpLeft className="h-3 w-3" /> : <ShieldCheck className="h-3 w-3" />}
                {trimmed ? "Accepted, Lines Struck" : revised ? "Approved After Revision" : "Approved First Time"}
              </span>
            }
          >
            <div className="text-[12.5px] text-mute">{t.brief}</div>
            <div className="mt-3 grid gap-3 text-[12px] md:grid-cols-3">
              <div>
                <div className="mb-1 text-[11px] uppercase tracking-wider text-mute">Context Given</div>
                {t.context.map((k) => SECTIONS[k].label).join(", ")}
                <div className="text-ink/40">{preset.sections.length - t.context.length} of {preset.sections.length} sections withheld</div>
              </div>
              <div>
                <div className="mb-1 text-[11px] uppercase tracking-wider text-mute">May</div>
                {t.may.map((r, k) => <div key={k} className="flex gap-1.5"><Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" />{r}</div>)}
              </div>
              <div>
                <div className="mb-1 text-[11px] uppercase tracking-wider text-mute">May Not</div>
                {t.mayNot.map((r, k) => <div key={k} className="flex gap-1.5"><X className="mt-0.5 h-3 w-3 shrink-0 text-red-500" />{r}</div>)}
              </div>
            </div>
            <div className="mt-3 space-y-2">
              {t.rounds.map((r, k) => {
                const ok = r.audit.verdict === "approve";
                return (
                  <div key={k} className="rounded-md bg-ink/[.03] p-3">
                    <div className="mb-1.5 flex items-center gap-2 text-[11px] uppercase tracking-wider text-mute">
                      Round {k + 1}
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 normal-case tracking-normal ${ok ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                        {ok ? <ShieldCheck className="h-3 w-3" /> : <CornerUpLeft className="h-3 w-3" />} {ok ? "Approved" : "Sent Back"}
                      </span>
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-[12px] leading-relaxed text-ink/80">{r.output}</pre>
                    {!ok && (
                      <div className="mt-2 flex gap-2 border-t border-line pt-2 text-[12px] text-amber-800">
                        <img src="/team/rupert.png" alt="" className="h-6 w-6 shrink-0 rounded-full object-cover object-top" />
                        <div>
                          {r.audit.issues.map((x, j) => <div key={j}>“{x.quote}”: {x.problem}</div>)}
                          {r.audit.feedback && <div className="mt-1 text-ink/70">Rupert: {r.audit.feedback}</div>}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Collapse>
        );
      })}
    </div>
  );
}

export default function Result({ s, elapsed, onReset }) {
  const [tab, setTab] = useState("compare");
  const preset = PRESETS[s.preset];
  const tasks = Object.values(s.tasks);
  const b = density(s.scores.baseline);
  const f = density(s.scores.final);
  const cut = b > 0 ? Math.round((1 - f / b) * 100) : 0;
  const bf = s.scores.baseline.flags.length;
  const ff = s.scores.final.flags.length;
  const sentBack = tasks.filter((t) => t.rounds.length > 1).length;
  const TABS = [["compare", "Before & After"], ["final", "The Deliverable"], ["trail", "Audit Trail"]];

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-mute">{preset.title} · Result</div>
          <h2 className="mt-1 text-2xl font-light tracking-tight">
            {bf === 0 && ff === 0 ? (
              "No Slop Found in Either Version"
            ) : ff < bf ? (
              <>
                Same Request, <span className="text-primary">{bf} Flagged {bf === 1 ? "Passage" : "Passages"} Down to <CountUp value={ff} /></span>
                {bf >= 10 && cut > 0 && <span className="ml-2 text-base text-mute">({cut}% less per 100 words)</span>}
              </>
            ) : (
              "No Reduction on This Run"
            )}
          </h2>
        </div>
        <button onClick={onReset} className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md border border-line bg-white px-3 text-[12.5px] hover:border-ink/30">
          <RotateCcw className="h-3.5 w-3.5" /> New Task
        </button>
      </div>

      <div className="mt-5 grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr_1fr]">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg border border-line bg-white p-4">
          <div className="text-[12px] text-mute">One-Shot Answer</div>
          <div className="mt-1 text-3xl font-light text-red-600"><CountUp value={bf} /></div>
          <div className="text-[12px] text-mute">flagged passages · {b.toFixed(1)} per 100 words</div>
        </motion.div>
        <div className="hidden items-center text-ink/30 md:flex"><ArrowRight className="h-5 w-5" /></div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="rounded-lg border border-emerald-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <div className="text-[12px] text-mute">Rupert's Team</div>
            <div className="flex -space-x-1.5">
              {tasks.map((t) => <div key={t.id} className="rounded-full ring-2 ring-white"><Avatar agent={t.agent} size={22} /></div>)}
            </div>
          </div>
          <div className="mt-1 text-3xl font-light text-emerald-600"><CountUp value={ff} /></div>
          <div className="text-[12px] text-mute">flagged passages · {f.toFixed(1)} per 100 words</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="rounded-lg border border-line bg-white p-4 text-[12.5px] leading-relaxed text-ink/70">
          <div>{tasks.length} mini-tasks, {tasks.reduce((n, t) => n + t.rounds.length, 0)} audits</div>
          <div>{sentBack} sent back for revision</div>
          <div>{s.calls} model calls in {elapsed}s</div>
        </motion.div>
      </div>

      <Collapse className="mt-3" title="How This Is Measured">
        <p className="text-[12.5px] leading-relaxed text-ink/70">
          Measured on this run, not a fixed figure. An independent review reads each version blind against the source file and flags
          unsupported numbers, unsupported claims, generic statements and filler. The one-shot answer is the same request sent as a
          single prompt with the whole file.
        </p>
      </Collapse>

      <div className="mt-6 flex gap-1 border-b border-line">
        {TABS.map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} className={`relative px-3 py-2 text-[13px] ${tab === id ? "text-ink" : "text-mute hover:text-ink"}`}>
            {label}
            {tab === id && <motion.div layoutId="tab" className="absolute inset-x-0 -bottom-px h-0.5 bg-primary" />}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {tab === "compare" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <Column title="One-Shot Answer" sub="One prompt, the whole file, no supervision." text={s.baseline} score={s.scores.baseline} tone="text-red-600" />
            <Column title="Rupert's Team" sub="Mini-tasks, minimal context, audited." text={s.final} score={s.scores.final} tone="text-emerald-600" />
          </div>
        )}
        {tab === "final" && <Doc text={s.final} />}
        {tab === "trail" && <Trail tasks={tasks} preset={preset} />}
      </div>
    </div>
  );
}
