import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Check, Copy, Languages, Loader2, Minus, PenLine, RefreshCw, Sparkles, X } from "lucide-react";
import { useAnalyze, useCoverLetter } from "../hooks/useAi";
import { aiApi } from "../api/ai";
import { formatDate } from "../lib/dates";
import { ui } from "../lib/ui";

// A ring that fills up to the score (pure SVG: no chart library)
function ScoreRing({ score }) {
  const r = 34;
  const circumference = 2 * Math.PI * r;
  const label = score >= 75 ? "Strong match" : score >= 50 ? "Good match" : score >= 30 ? "Partial match" : "Weak match";
  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 80 80" className="size-20 -rotate-90" role="img" aria-label={`Match score ${score} out of 100`}>
        <circle cx="40" cy="40" r={r} className="fill-none stroke-surface-2" strokeWidth="8" />
        <circle
          cx="40" cy="40" r={r}
          className="fill-none stroke-brand transition-all duration-700"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - score / 100)}
        />
      </svg>
      <div>
        <p className="text-3xl font-semibold tabular-nums">{score}<span className="text-base text-muted">/100</span></p>
        <p className="text-sm font-medium text-muted">{label}</p>
      </div>
    </div>
  );
}

// "React ✓"  "Kubernetes –"   (must-haves are bold; the icon + text say it, not only the colour)
function SkillChip({ skill }) {
  return (
    <span
      className={
        "inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs ring-1 " +
        (skill.have ? "bg-brand-soft text-fg ring-brand/30" : "bg-surface-2 text-muted ring-line") +
        (skill.required ? " font-semibold" : "")
      }
      title={`${skill.required ? "Must-have" : "Nice-to-have"} · ${skill.have ? "in your CV" : "not in your CV"}`}
    >
      {skill.have ? <Check className="size-3 text-brand" /> : <Minus className="size-3" />}
      {skill.name}
    </span>
  );
}

function Analysis({ app }) {
  const a = app.analysis;
  const missingMust = a.skills.filter((s) => s.required && !s.have).length;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <ScoreRing score={a.score} />
        {a.languages.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {a.languages.map((l) => (
              <span key={l.language} className="inline-flex items-center gap-1.5 rounded-lg bg-surface-2 px-2.5 py-1 text-xs ring-1 ring-line">
                <Languages className="size-3.5 text-muted" /> {l.language} <b>{l.level}</b>
              </span>
            ))}
          </div>
        )}
      </div>

      <p className="text-sm">{a.summary}</p>

      <div>
        <p className="mb-2 text-xs font-medium text-muted">
          Skills the job asks for <span className="font-normal">· bold = must-have · {missingMust} must-have{missingMust === 1 ? "" : "s"} missing</span>
        </p>
        <div className="flex flex-wrap gap-1.5">
          {a.skills.map((s) => <SkillChip key={s.name} skill={s} />)}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-medium text-muted">Why you fit</p>
          <ul className="space-y-1.5 text-sm">{a.strengths.map((s) => <li key={s} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-brand" />{s}</li>)}</ul>
        </div>
        <div>
          <p className="mb-2 text-xs font-medium text-muted">Gaps and how to handle them</p>
          <ul className="space-y-1.5 text-sm">{a.gaps.map((g) => <li key={g} className="flex gap-2"><Minus className="mt-0.5 size-4 shrink-0 text-muted" />{g}</li>)}</ul>
        </div>
      </div>
    </div>
  );
}

// A box of text with a "Copy" button in the corner
function TextBox({ text, tone = "default" }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="relative">
      <pre
        className={
          "max-h-96 overflow-y-auto whitespace-pre-wrap rounded-xl p-4 pr-20 font-sans text-sm leading-relaxed ring-1 " +
          (tone === "translation" ? "bg-brand-soft/40 ring-brand/20" : "bg-surface-2/60 ring-line")
        }
      >
        {text}
      </pre>
      <button onClick={copy} className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-lg bg-surface px-2 py-1 text-xs ring-1 ring-line hover:text-brand">
        {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

const TRANSLATE_TO = [
  { value: "en", label: "English" },
  { value: "fr", label: "Français" },
  { value: "de", label: "Deutsch" },
];

function CoverLetter({ app }) {
  const write = useCoverLetter();
  const translate = useMutation({ mutationFn: ({ text, to }) => aiApi.translate(text, to) });
  const [language, setLanguage] = useState(app.coverLetter?.language ?? "de");
  const [to, setTo] = useState("en");
  const letter = app.coverLetter;

  // A new letter → the old translation no longer matches: hide it
  const rewrite = () => {
    translate.reset();
    write.mutate({ id: app._id, language });
  };

  return (
    <div className="space-y-3 border-t border-line pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="inline-flex items-center gap-2 text-sm font-semibold">
          <PenLine className="size-4 text-brand" /> Cover letter {letter && <span className="font-normal text-muted">· {formatDate(letter.createdAt)}</span>}
        </h3>
        <div className="flex items-center gap-2">
          <select value={language} onChange={(e) => setLanguage(e.target.value)} className="rounded-lg border border-line bg-surface px-2 py-1.5 text-sm" aria-label="Language">
            <option value="de">Deutsch (Anschreiben)</option>
            <option value="en">English</option>
          </select>
          <button onClick={rewrite} disabled={write.isPending} className={`${ui.btnGhost} border border-line`}>
            {write.isPending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4 text-brand" />}
            {write.isPending ? "Writing…" : letter ? "Rewrite" : "Write it"}
          </button>
        </div>
      </div>
      {write.isError && <p className={ui.alert}>{write.error.message}</p>}

      {letter && (
        <>
          <TextBox text={letter.text} />

          {/* Translate: to understand the letter (the original stays the one you send) */}
          <div className="flex flex-wrap items-center gap-2">
            <Languages className="size-4 text-muted" />
            <span className="text-xs text-muted">Translate to</span>
            <select value={to} onChange={(e) => setTo(e.target.value)} className="rounded-lg border border-line bg-surface px-2 py-1 text-sm" aria-label="Translate to">
              {TRANSLATE_TO.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
            <button
              onClick={() => translate.mutate({ text: letter.text, to })}
              disabled={translate.isPending}
              className={`${ui.btnGhost} border border-line py-1`}
            >
              {translate.isPending ? <Loader2 className="size-4 animate-spin" /> : <Languages className="size-4 text-brand" />}
              {translate.isPending ? "Translating…" : "Translate"}
            </button>
          </div>
          {translate.isError && <p className={ui.alert}>{translate.error.message}</p>}
          {translate.data && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted">Translation · {TRANSLATE_TO.find((l) => l.value === translate.variables.to)?.label} (for you to understand: send the original)</p>
                <button onClick={() => translate.reset()} className="inline-flex items-center gap-1 text-xs text-muted hover:text-fg">
                  <X className="size-3.5" /> Hide
                </button>
              </div>
              <TextBox text={translate.data.text} tone="translation" />
            </div>
          )}

          <p className="text-xs text-muted">A draft: read it, fix every detail, make it yours. Never send AI text unchecked.</p>
        </>
      )}
    </div>
  );
}

// The whole "AI assistant" card of the detail page
export default function AiPanel({ app }) {
  const analyze = useAnalyze();
  const needsCv = analyze.error?.message?.includes("Profile");

  return (
    <section className={`${ui.card} space-y-5 p-6`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-lg shadow-emerald-600/20">
            <Sparkles className="size-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold">AI assistant</h2>
            <p className="text-xs text-muted">
              {app.analysis ? `Analyzed ${formatDate(app.analysis.analyzedAt)} · compares the job ad (Notes) with your CV` : "Compares the job ad in Notes with your CV"}
            </p>
          </div>
        </div>
        <button onClick={() => analyze.mutate(app._id)} disabled={analyze.isPending} className={app.analysis ? `${ui.btnGhost} border border-line` : ui.btnPrimary}>
          {analyze.isPending ? <Loader2 className="size-4 animate-spin" /> : app.analysis ? <RefreshCw className="size-4" /> : <Sparkles className="size-4" />}
          {analyze.isPending ? "Analyzing…" : app.analysis ? "Analyze again" : "Analyze my match"}
        </button>
      </div>

      {analyze.isError && (
        <p className={ui.alert}>
          {analyze.error.message} {needsCv && <Link to="/profile" className="font-semibold underline">Go to Profile</Link>}
        </p>
      )}

      {app.analysis ? (
        <Analysis app={app} />
      ) : (
        !analyze.isPending && <p className="text-sm text-muted">Get a match score, the skills you have and miss, and the language level the company expects.</p>
      )}

      <CoverLetter app={app} />
    </section>
  );
}