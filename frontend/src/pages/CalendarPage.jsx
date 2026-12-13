import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BellRing, CalendarClock, ChevronLeft, ChevronRight, Download, MessagesSquare, Send } from "lucide-react";
import { useBoard } from "../hooks/useBoard";
import { buildIcs, downloadFile } from "../lib/ics";
import { daysUntil, formatDate, relativeDays } from "../lib/dates";
import { ui } from "../lib/ui";

// The 4 kinds of dates we show. Icon + label + colour: colour is never the only clue.
const KINDS = {
  interview: { label: "Interview", icon: MessagesSquare, chip: "bg-sky-500/10 text-sky-800 ring-sky-500/25 dark:text-sky-200" },
  deadline: { label: "Deadline", icon: CalendarClock, chip: "bg-rose-500/10 text-rose-800 ring-rose-500/20 dark:text-rose-200" },
  followup: { label: "Follow up", icon: BellRing, chip: "bg-amber-500/10 text-amber-900 ring-amber-500/25 dark:text-amber-200" },
  applied: { label: "Applied", icon: Send, chip: "bg-surface-2 text-muted ring-line" },
};

const key = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Every application → its dates as events
function toEvents(apps) {
  const events = [];
  for (const a of apps) {
    const add = (kind, iso) => iso && events.push({ id: `${a._id}-${kind}`, appId: a._id, kind, date: new Date(iso), company: a.company, position: a.position });
    if (a.status === "interview" || a.interviewAt) add("interview", a.interviewAt);
    if (["wishlist", "applied"].includes(a.status)) add("deadline", a.deadline);
    if (["applied", "interview"].includes(a.status)) add("followup", a.followUpAt);
    add("applied", a.appliedAt);
  }
  return events.sort((x, y) => x.date - y.date);
}

// The 6 weeks shown for a month (starting on Monday)
function monthGrid(year, month) {
  const first = new Date(year, month, 1);
  const start = new Date(first);
  start.setDate(1 - ((first.getDay() + 6) % 7)); // back to Monday
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

export default function CalendarPage() {
  const { data, isPending, isError, error } = useBoard();
  const today = new Date();
  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() });

  const events = useMemo(() => toEvents(data ? Object.values(data).flat() : []), [data]);
  const byDay = useMemo(() => {
    const map = {};
    for (const e of events) (map[key(e.date)] ??= []).push(e);
    return map;
  }, [events]);

  const days = monthGrid(cursor.year, cursor.month);
  const monthName = new Date(cursor.year, cursor.month, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const move = (delta) => {
    const d = new Date(cursor.year, cursor.month + delta, 1);
    setCursor({ year: d.getFullYear(), month: d.getMonth() });
  };

  // What's coming in the next 30 days (applied dates are history, not "coming")
  const upcoming = events.filter((e) => e.kind !== "applied" && daysUntil(e.date) >= 0 && daysUntil(e.date) <= 30);

  const exportIcs = () => {
    const ics = buildIcs(
      upcoming.map((e) => ({
        id: e.id,
        date: e.date,
        title: `${KINDS[e.kind].label}: ${e.company}`,
        description: `${e.position}\nOpen in ApplyBoard: ${window.location.origin}/applications/${e.appId}`,
        url: `${window.location.origin}/applications/${e.appId}`,
      }))
    );
    downloadFile("applyboard.ics", ics);
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Calendar</h1>
          <p className="mt-1 text-sm text-muted">Interviews, deadlines and follow-ups, month by month.</p>
        </div>
        <button onClick={exportIcs} disabled={!upcoming.length} className={`${ui.btnGhost} border border-line bg-surface`} title="Download a .ics file for Google Calendar, Outlook or Apple Calendar">
          <Download className="size-4 text-brand" /> Add to my calendar (.ics)
        </button>
      </div>

      {isError && <p className={ui.alert}>{error.message}</p>}
      {isPending && <div className="h-[32rem] animate-pulse rounded-2xl bg-surface-2/60" />}

      {data && (
        <div className="grid items-start gap-4 lg:grid-cols-[1fr_18rem]">
          {/* Month grid */}
          <section className={`${ui.card} overflow-hidden`}>
            <header className="flex items-center gap-2 border-b border-line px-5 py-3">
              <h2 className="text-lg font-semibold capitalize">{monthName}</h2>
              <div className="ml-auto flex items-center gap-1">
                <button onClick={() => setCursor({ year: today.getFullYear(), month: today.getMonth() })} className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted ring-1 ring-line hover:text-fg">Today</button>
                <button onClick={() => move(-1)} className="grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg" aria-label="Previous month"><ChevronLeft className="size-4" /></button>
                <button onClick={() => move(1)} className="grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg" aria-label="Next month"><ChevronRight className="size-4" /></button>
              </div>
            </header>
            <div className="grid grid-cols-7 border-b border-line bg-surface-2/40 text-center text-[11px] font-semibold uppercase tracking-wider text-muted">
              {WEEKDAYS.map((d) => <div key={d} className="py-2">{d}</div>)}
            </div>
            <div className="grid grid-cols-7">
              {days.map((d) => {
                const inMonth = d.getMonth() === cursor.month;
                const isToday = key(d) === key(today);
                const list = byDay[key(d)] ?? [];
                return (
                  <div key={key(d)} className={`min-h-24 border-b border-r border-line p-1.5 ${inMonth ? "" : "bg-surface-2/30"}`}>
                    <span className={`grid size-6 place-items-center rounded-full text-xs ${isToday ? "bg-brand font-semibold text-brand-fg" : inMonth ? "text-fg" : "text-muted/60"}`}>
                      {d.getDate()}
                    </span>
                    <div className="mt-1 space-y-1">
                      {list.slice(0, 3).map((e) => {
                        const { icon: Icon, chip, label } = KINDS[e.kind];
                        return (
                          <Link key={e.id} to={`/applications/${e.appId}`} title={`${label}: ${e.company} · ${e.position}`} className={`flex items-center gap-1 truncate rounded-md px-1.5 py-0.5 text-[11px] font-medium ring-1 hover:brightness-95 ${chip}`}>
                            <Icon className="size-3 shrink-0" /> <span className="truncate">{e.company}</span>
                          </Link>
                        );
                      })}
                      {list.length > 3 && <p className="px-1.5 text-[11px] text-muted">+{list.length - 3} more</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Side: legend + next 30 days */}
          <aside className="space-y-4">
            <section className={`${ui.card} p-5`}>
              <h2 className="text-sm font-semibold">Coming up · 30 days</h2>
              {upcoming.length === 0 ? (
                <p className="mt-3 text-sm text-muted">Nothing planned. Add deadlines, follow-ups or interview dates to your applications.</p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {upcoming.map((e) => {
                    const { icon: Icon, chip, label } = KINDS[e.kind];
                    return (
                      <li key={e.id}>
                        <Link to={`/applications/${e.appId}`} className="flex items-center gap-2.5 rounded-lg p-1 hover:bg-surface-2/60">
                          <span className={`grid size-8 shrink-0 place-items-center rounded-lg ring-1 ${chip}`}><Icon className="size-4" /></span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium">{label}: {e.company}</span>
                            <span className="block text-xs text-muted">{formatDate(e.date)} · {relativeDays(e.date)}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
            <section className={`${ui.card} p-5`}>
              <h2 className="mb-3 text-sm font-semibold">Legend</h2>
              <ul className="space-y-2 text-sm">
                {Object.entries(KINDS).map(([k, { icon: Icon, chip, label }]) => (
                  <li key={k} className="flex items-center gap-2"><span className={`grid size-6 place-items-center rounded-md ring-1 ${chip}`}><Icon className="size-3.5" /></span>{label}</li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
