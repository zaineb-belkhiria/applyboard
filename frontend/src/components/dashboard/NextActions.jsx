import { Link } from "react-router-dom";
import { AlarmClock, BellRing, CalendarClock, ChevronRight, Hourglass, MessagesSquare, Trophy } from "lucide-react";

// One icon + colour per kind of action (the icon and the text carry the meaning, not only the colour)
const KINDS = {
  deadline: { icon: CalendarClock, tone: "bg-rose-500/10 text-rose-600 dark:text-rose-400" },
  missed: { icon: AlarmClock, tone: "bg-rose-500/10 text-rose-600 dark:text-rose-400" },
  followup: { icon: BellRing, tone: "bg-amber-500/10 text-amber-700 dark:text-amber-300" },
  interview: { icon: MessagesSquare, tone: "bg-sky-500/10 text-sky-700 dark:text-sky-300" },
  stale: { icon: Hourglass, tone: "bg-surface-2 text-muted" },
  offer: { icon: Trophy, tone: "bg-brand-soft text-brand" },
};

const when = (due) => {
  if (due === null || due === undefined) return null;
  if (due === 0) return "today";
  if (due === 1) return "tomorrow";
  if (due < 0) return `${-due}d late`;
  return `in ${due} days`;
};

// The smart to-do list computed by the API (/stats → actions)
export default function NextActions({ actions }) {
  if (!actions.length) {
    return <p className="py-8 text-center text-sm text-muted">Nothing urgent. Add a new application or set follow-up dates to stay on track.</p>;
  }
  return (
    <ul className="-mx-2 divide-y divide-line">
      {actions.map((a) => {
        const { icon: Icon, tone } = KINDS[a.kind] ?? KINDS.stale;
        const label = when(a.due);
        return (
          <li key={`${a.kind}-${a.id}`}>
            <Link to={`/applications/${a.id}`} className="group flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-surface-2/60">
              <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${tone}`}>
                <Icon className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{a.title}</p>
                <p className="truncate text-xs text-muted">{a.hint}</p>
              </div>
              {label && (
                <span className={`shrink-0 text-xs font-medium ${a.due <= 0 ? "text-rose-600 dark:text-rose-400" : "text-muted"}`}>{label}</span>
              )}
              <ChevronRight className="size-4 shrink-0 text-muted opacity-0 transition group-hover:opacity-100" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
