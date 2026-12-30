import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, RotateCcw, ShieldCheck, CornerUpLeft, Check, X } from "lucide-react";
import { AGENTS, PRESETS, SECTIONS } from "../../api/_lib/data.js";
import { density } from "../lib/pipeline.js";
import { Avatar, CountUp, Doc, FLAG } from "./Bits.jsx";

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
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <div className="text-[13px] font-medium">{title}</div>
        <div className={`text-[12px] tabular-nums ${tone}`}>{score.flags.length} {score.flags.length === 1 ? "flag" : "flags"} · {score.words} words</div>
      </div>
      <div className="mb-3 text-[12px] text-mute">{sub}</div>
      <div className="mb-3"><Legend flags={score.flags} /></div>
      <Doc text={text} flags={score.flags} compact />
    </div>
  );
}

function Trail({ tasks, preset }) {
  return (
    <div className="space-y-3">
      {tasks.map((t) => {
        const a = AGENTS[t.agent];
        return (
          <div key={t.id} className="rounded-md border border-line bg-white p-4">
            <div className="flex items-center gap-2.5">
              <Avatar agent={t.agent} />
              <div className="text-[13px]">{a.name} <span className="text-mute">· {a.role}</span></div>
              <div className="ml-auto text-[12px] text-mute">{t.rounds.length} audit{t.rounds.length > 1 ? "s" : ""}</div>
            </div>
            <div className="mt-2 text-[13.5px] font-medium">{t.title}</div>
            <div className="text-[12.5px] text-mute">{t.brief}</div>
            <div className="mt-3 grid gap-3 text-[12px] md:grid-cols-3">
              <div>
                <div className="mb-1 text-[11px] uppercase tracking-wider text-mute">Context given</div>
                {t.context.map((k) => SECTIONS[k].label).join(", ")}
                <div className="text-ink/40">{preset.sections.length - t.context.length} of {preset.sections.length} sections withheld</div>
              </div>
              <div>
                <div className="mb-1 text-[11px] uppercase tracking-wider text-mute">May</div>
                {t.may.map((r, k) => <div key={k} className="flex gap-1.5"><Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" />{r}</div>)}
              </div>
              <div>
                <div className="mb-1 text-[11px] uppercase tracking-wider text-mute">May not</div>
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
                        {ok ? <ShieldCheck className="h-3 w-3" /> : <CornerUpLeft className="h-3 w-3" />} {ok ? "Approved" : "Sent back"}
                      </span>
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-[12px] leading-relaxed text-ink/80">{r.output}</pre>
                    {!ok && (
                      <div className="mt-2 border-t border-line pt-2 text-[12px] text-amber-800">
                        {r.audit.issues.map((x, j) => <div key={j}>“{x.quote}”: {x.problem}</div>)}
                        {r.audit.feedback && <div className="mt-1 text-ink/70">Rupert: {r.audit.feedback}</div>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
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
  const TABS = [["compare", "Before and after"], ["final", "The deliverable"], ["trail", "Audit trail"]];

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-mute">{preset.title} · result</div>
          <h2 className="mt-1 text-2xl font-light tracking-tight">
            {bf === 0 && ff === 0 ? (
              "No slop found in either version"
            ) : ff < bf ? (
              <>
                Same request, <span className="text-primary">{bf} flagged {bf === 1 ? "passage" : "passages"} down to <CountUp value={ff} /></span>
                {bf >= 10 && cut > 0 && <span className="ml-2 text-base text-mute">({cut}% less per 100 words)</span>}
              </>
            ) : (
              "No reduction on this run"
            )}
          </h2>
        </div>
        <button onClick={onReset} className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md border border-line bg-white px-3 text-[12.5px] hover:border-ink/30">
          <RotateCcw className="h-3.5 w-3.5" /> New task
        </button>
      </div>

      <div className="mt-5 grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr_1fr]">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg border border-line bg-white p-4">
          <div className="text-[12px] text-mute">One-shot answer</div>
          <div className="mt-1 text-3xl font-light text-red-600"><CountUp value={b} decimals={1} /></div>
          <div className="text-[12px] text-mute">flags per 100 words · {s.scores.baseline.flags.length} in total</div>
        </motion.div>
        <div className="hidden items-center text-ink/30 md:flex"><ArrowRight className="h-5 w-5" /></div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="rounded-lg border border-emerald-200 bg-white p-4">
          <div className="text-[12px] text-mute">Rupert's team</div>
          <div className="mt-1 text-3xl font-light text-emerald-600"><CountUp value={f} decimals={1} /></div>
          <div className="text-[12px] text-mute">flags per 100 words · {s.scores.final.flags.length} in total</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="rounded-lg border border-line bg-white p-4 text-[12.5px] leading-relaxed text-ink/70">
          <div>{tasks.length} mini-tasks, {tasks.reduce((n, t) => n + t.rounds.length, 0)} audits</div>
          <div>{sentBack} sent back for revision</div>
          <div>{s.calls} model calls in {elapsed}s</div>
        </motion.div>
      </div>
      <p className="mt-2 text-[12px] text-mute">
        Measured on this run, not a fixed figure: an independent review reads each version blind against the source file and flags
        unsupported numbers, unsupported claims, generic statements and filler. The one-shot answer is the same request sent as a single prompt.
      </p>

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
            <Column title="One-shot answer" sub="One prompt, the whole file, no supervision." text={s.baseline} score={s.scores.baseline} tone="text-red-600" />
            <Column title="Rupert's team" sub="Mini-tasks, minimal context, audited." text={s.final} score={s.scores.final} tone="text-emerald-600" />
          </div>
        )}
        {tab === "final" && <Doc text={s.final} />}
        {tab === "trail" && <Trail tasks={tasks} preset={preset} />}
      </div>
    </div>
  );
}
