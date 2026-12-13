import { BellRing, CalendarClock, CheckCircle2, CircleDot, FileText, MessagesSquare, Plus, Send, Sparkles, Trophy, XCircle } from "lucide-react";
import { statusInfo } from "../lib/constants";
import { daysUntil, formatDate, relativeDays } from "../lib/dates";
import { ui } from "../lib/ui";

// What happened to this application, in order, + what's coming next
const STATUS_ICON = { wishlist: Plus, applied: Send, interview: MessagesSquare, offer: Trophy, rejected: XCircle };

function buildEvents(app) {
  const events = [];

  // 1) Status changes saved by the server (applications created before Phase 11 have none)
  for (const h of app.history ?? []) {
    events.push({
      at: h.at,
      icon: STATUS_ICON[h.to] ?? CircleDot,
      dot: statusInfo(h.to).dot,
      title: h.from ? `Moved to ${statusInfo(h.to).label}` : `Added to ${statusInfo(h.to).label}`,
      text: h.from ? `from ${statusInfo(h.from).label}` : null,
    });
  }
  if (!app.history?.length) {
    events.push({ at: app.createdAt, icon: Plus, dot: "bg-slate-400", title: "Added to ApplyBoard" });
    if (app.appliedAt) events.push({ at: app.appliedAt, icon: Send, dot: "bg-sky-500", title: "Applied" });
  }

  // 2) What the AI did
  if (app.analysis?.analyzedAt) {
    events.push({ at: app.analysis.analyzedAt, icon: Sparkles, dot: "bg-brand", title: `AI match analysis: ${app.analysis.score}/100` });
  }
  if (app.coverLetter?.createdAt) {
    events.push({ at: app.coverLetter.createdAt, icon: FileText, dot: "bg-brand", title: `Cover letter written (${app.coverLetter.language?.toUpperCase()})` });
  }

  return events.filter((e) => e.at).sort((a, b) => new Date(a.at) - new Date(b.at));
}

function upcoming(app) {
  const list = [
    { iso: app.interviewAt, icon: MessagesSquare, label: "Interview" },
    { iso: app.followUpAt, icon: BellRing, label: "Follow up" },
    { iso: ["wishlist", "applied"].includes(app.status) ? app.deadline : null, icon: CalendarClock, label: "Deadline" },
  ];
  return list.filter((x) => x.iso && daysUntil(x.iso) >= 0).sort((a, b) => new Date(a.iso) - new Date(b.iso));
}

export default function Timeline({ app }) {
  const events = buildEvents(app);
  const next = upcoming(app);

  return (
    <section className={`${ui.card} p-6`}>
      <h2 className="text-sm font-semibold">Timeline</h2>

      {next.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {next.map(({ iso, icon: Icon, label }) => (
            <span key={label} className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/10 px-2.5 py-1 text-xs font-medium text-sky-700 ring-1 ring-sky-500/20 dark:text-sky-300">
              <Icon className="size-3.5" /> {label} {relativeDays(iso)} · {formatDate(iso)}
            </span>
          ))}
        </div>
      )}

      <ol className="relative mt-5 space-y-5 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-line">
        {events.map((e, i) => (
          <li key={i} className="relative flex gap-3">
            <span className="relative z-10 grid size-8 shrink-0 place-items-center rounded-full bg-surface ring-1 ring-line">
              <e.icon className="size-4 text-muted" />
              <span className={`absolute -right-0.5 -top-0.5 size-2.5 rounded-full ring-2 ring-surface ${e.dot}`} />
            </span>
            <div className="pt-1">
              <p className="text-sm font-medium">{e.title}</p>
              <p className="text-xs text-muted">
                {formatDate(e.at)}
                {e.text && ` · ${e.text}`}
              </p>
            </div>
          </li>
        ))}
        {app.status === "offer" && (
          <li className="relative flex gap-3">
            <span className="relative z-10 grid size-8 shrink-0 place-items-center rounded-full bg-brand text-brand-fg">
              <CheckCircle2 className="size-4" />
            </span>
            <p className="pt-1.5 text-sm font-medium text-brand">Offer received, congratulations!</p>
          </li>
        )}
      </ol>
    </section>
  );
}
