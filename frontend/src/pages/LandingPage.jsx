import { Link } from "react-router-dom";
import {
  ArrowRight, BellRing, CheckCircle2, Code2, FileText, Globe2, LayoutDashboard, Link2,
  Lock, Sparkles, SquareKanban, WandSparkles,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Logo from "../components/Logo";
import ThemeToggle from "../components/ThemeToggle";
import DemoButton from "../components/DemoButton";
import { ui } from "../lib/ui";

const REPO = "https://github.com/zaineb-belkhiria/applyboard";

const FEATURES = [
  { icon: SquareKanban, title: "One board for every application", text: "Drag cards from Wishlist to Offer. Order, status and dates are saved instantly." },
  { icon: Link2, title: "Import a job in one click", text: "Paste a link from Greenhouse, Lever or a career page and the form fills itself." },
  { icon: WandSparkles, title: "AI match score", text: "See which required skills you have, which you miss, and how to talk about the gaps." },
  { icon: FileText, title: "Cover letters in 4 languages", text: "A draft in English, French, German or Spanish, built only from facts in your CV." },
  { icon: BellRing, title: "Never miss a deadline", text: "Upcoming deadlines and follow-ups appear on your dashboard before it's too late." },
  { icon: Lock, title: "Private by design", text: "Your CV PDF is read in your browser. Only you can see your data." },
];

const STEPS = [
  { title: "Add a job", text: "Paste a link, paste the ad's text, or type it in." },
  { title: "Get your match", text: "The AI compares the ad with your CV and tells you honestly where you stand." },
  { title: "Apply and follow up", text: "Write the letter, move the card, and let the dashboard remind you what's next." },
];

const STACK = ["React 19", "Vite", "Tailwind CSS", "TanStack Query", "Node.js", "Express 5", "MongoDB", "Gemini API", "JWT cookies"];

// ── The product preview in the hero: a small board, drawn in HTML ──
const COLUMNS = [
  { title: "Wishlist", dot: "bg-slate-400", cards: [{ c: "Stripe", r: "SWE Intern · Dublin", tag: "Deadline in 2 days", urgent: true }, { c: "Atlassian", r: "Graduate · Sydney" }] },
  { title: "Applied", dot: "bg-sky-500", cards: [{ c: "Shopify", r: "Frontend · Remote" }, { c: "Datadog", r: "Intern · Paris" }] },
  { title: "Interview", dot: "bg-amber-500", cards: [{ c: "N26", r: "Backend · Berlin", score: 81 }, { c: "Spotify", r: "Backend · Stockholm", score: 74 }] },
  { title: "Offer", dot: "bg-emerald-500", cards: [{ c: "SAP", r: "Full-stack · Walldorf" }] },
];

function BoardPreview() {
  return (
    <div className="relative">
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-emerald-400/25 via-teal-400/10 to-transparent blur-2xl" />
      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl shadow-emerald-900/10">
        <div className="flex items-center gap-1.5 border-b border-line bg-surface-2/60 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-rose-400/80" />
          <span className="size-2.5 rounded-full bg-amber-400/80" />
          <span className="size-2.5 rounded-full bg-emerald-400/80" />
          <span className="ml-3 text-xs text-muted">applyboard / board</span>
        </div>
        <div className="grid grid-cols-4 gap-2.5 p-3">
          {COLUMNS.map((col) => (
            <div key={col.title} className="rounded-xl bg-surface-2/60 p-2">
              <p className="mb-2 flex items-center gap-1.5 px-1 text-[11px] font-semibold">
                <span className={`size-1.5 rounded-full ${col.dot}`} /> {col.title}
              </p>
              <div className="space-y-2">
                {col.cards.map((card) => (
                  <div key={card.c} className="rounded-lg border border-line bg-surface p-2 shadow-card">
                    <div className="flex items-center gap-1.5">
                      <span className="grid size-5 place-items-center rounded bg-surface-2 text-[10px] font-bold ring-1 ring-line">{card.c[0]}</span>
                      <span className="truncate text-[11px] font-semibold">{card.c}</span>
                    </div>
                    <p className="mt-1 truncate text-[10px] text-muted">{card.r}</p>
                    {card.urgent && <p className="mt-1.5 w-fit rounded bg-rose-500/10 px-1 text-[9px] font-medium text-rose-600 dark:text-rose-400">{card.tag}</p>}
                    {card.score && <p className="mt-1.5 w-fit rounded bg-brand-soft px-1 text-[9px] font-semibold text-brand">Match {card.score}</p>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Floating cards */}
      <div className="absolute -bottom-12 -left-6 hidden w-56 rounded-xl border border-line bg-surface p-3 shadow-xl sm:block">
        <p className="flex items-center gap-1.5 text-xs font-semibold"><Sparkles className="size-3.5 text-brand" /> AI match · N26</p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2"><div className="h-full w-[81%] rounded-full bg-brand" /></div>
        <p className="mt-1.5 text-[11px] text-muted">81/100 · Node.js ✓ SQL ✓ REST ✓ · AWS missing</p>
      </div>
      <div className="absolute -right-3 -top-5 hidden items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-xs shadow-xl sm:flex">
        <CheckCircle2 className="size-4 text-brand" /> Imported from Greenhouse
      </div>
    </div>
  );
}

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[40rem] bg-[radial-gradient(50%_60%_at_50%_0%,rgb(16_185_129/0.16),transparent)]" />

      {/* Navigation */}
      <header className="sticky top-0 z-20 border-b border-line/60 bg-bg/75 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-3.5">
          <Link to="/" className="shrink-0"><Logo /></Link>
          <div className="ml-6 hidden gap-6 text-sm text-muted md:flex">
            <a href="#features" className="hover:text-fg">Features</a>
            <a href="#how" className="hover:text-fg">How it works</a>
            <a href={REPO} target="_blank" rel="noreferrer" className="hover:text-fg">GitHub</a>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <Link to="/board" className={ui.btnPrimary}>Open my board <ArrowRight className="size-4" /></Link>
            ) : (
              <>
                <span className="hidden sm:block">
                  <Link to="/login" className={ui.btnGhost}>Log in</Link>
                </span>
                <Link to="/signup" className={`${ui.btnPrimary} whitespace-nowrap`}>Get started</Link>
              </>
            )}
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative mx-auto grid max-w-6xl items-center gap-14 px-6 pb-24 pt-16 lg:grid-cols-[1fr_1.1fr] lg:pt-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand-soft px-3 py-1 text-xs font-medium text-brand">
            <Sparkles className="size-3.5" /> AI match score · cover letters in 4 languages
          </p>
          <h1 className="mt-6 text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            Your job search,
            <br />
            <span className="bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">organised.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg text-muted">
            Track every internship, student job and full-time role in one place. Import offers in a click, see how well you match, and write better applications, anywhere in the world.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {user ? (
              <Link to="/board" className={`${ui.btnPrimary} px-6 py-3`}>Open my board <ArrowRight className="size-4" /></Link>
            ) : (
              <>
                <DemoButton className="sm:w-56" />
                <Link to="/signup" className={`${ui.btnGhost} border border-line bg-surface px-6`}>Create a free account</Link>
              </>
            )}
          </div>
          <p className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="size-3.5 text-brand" /> Free</span>
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="size-3.5 text-brand" /> No credit card</span>
            <span className="inline-flex items-center gap-1.5"><Globe2 className="size-3.5 text-brand" /> Any country, any role</span>
          </p>
        </div>
        <BoardPreview />
      </section>

      {/* Features */}
      <section id="features" className="border-y border-line bg-surface/60 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <p className="text-sm font-semibold text-brand">Features</p>
          <h2 className="mt-2 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">Everything between "I found a job" and "I got the offer".</h2>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-line bg-surface p-6 shadow-card transition hover:-translate-y-0.5 hover:border-brand/30">
                <div className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand"><Icon className="size-5" /></div>
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-6 py-24">
        <p className="text-sm font-semibold text-brand">How it works</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Three steps per application.</h2>
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="relative rounded-2xl border border-line bg-surface p-6">
              <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 text-sm font-bold text-white">{i + 1}</span>
              <h3 className="mt-4 font-semibold">{step.title}</h3>
              <p className="mt-1.5 text-sm text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Under the hood (for the curious, and for recruiters) */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="rounded-3xl border border-line bg-surface p-8 sm:p-10">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-xl">
              <p className="flex items-center gap-2 text-sm font-semibold text-brand"><LayoutDashboard className="size-4" /> Under the hood</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">Built like a real product.</h2>
              <p className="mt-2 text-sm text-muted">
                Cookie-based auth, validated inputs, rate limits, SSRF protection on imports, prompt-injection guards and retries on the AI, all open source.
              </p>
            </div>
            <a href={REPO} target="_blank" rel="noreferrer" className={`${ui.btnGhost} border border-line`}>
              <Code2 className="size-4" /> View the code
            </a>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {STACK.map((t) => <span key={t} className="rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium ring-1 ring-line">{t}</span>)}
          </div>
        </div>
      </section>

      {/* Final call to action */}
      {!user && (
        <section className="mx-auto max-w-6xl px-6 pb-24">
          <div className="relative overflow-hidden rounded-3xl bg-[#06110d] px-8 py-14 text-center text-white">
            <div className="pointer-events-none absolute -left-20 -top-24 size-80 rounded-full bg-emerald-500/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 right-0 size-80 rounded-full bg-teal-400/20 blur-3xl" />
            <h2 className="relative text-3xl font-semibold tracking-tight sm:text-4xl">See it with real data in 5 seconds.</h2>
            <p className="relative mx-auto mt-3 max-w-md text-white/70">A private demo account with 12 applications, AI analyses and a cover letter. No sign-up.</p>
            <div className="relative mx-auto mt-8 max-w-xs"><DemoButton /></div>
          </div>
        </section>
      )}

      <footer className="border-t border-line py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 text-sm text-muted">
          <Logo subtitle={false} />
          <p>Built with React, Node.js, MongoDB and Gemini · <a href={REPO} target="_blank" rel="noreferrer" className="hover:text-fg">Source on GitHub</a></p>
        </div>
      </footer>
    </div>
  );
}
