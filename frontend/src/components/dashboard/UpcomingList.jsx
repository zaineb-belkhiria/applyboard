import { Link } from "react-router-dom";
import { daysUntil, formatDate, relativeDays } from "../../lib/dates";

// A short list of applications with a date: "Bosch · Thesis ML     tomorrow"
export default function UpcomingList({ items, dateField, empty }) {
  if (!items.length) return <p className="py-6 text-center text-sm text-muted">{empty}</p>;

  return (
    <ul className="divide-y divide-line">
      {items.map((a) => {
        const days = daysUntil(a[dateField]);
        const late = days < 0;
        const soon = days >= 0 && days <= 3;
        return (
          <li key={a._id}>
            <Link to={`/applications/${a._id}`} className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-surface-2/60">
              <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface-2 text-xs font-semibold ring-1 ring-line">
                {a.company[0]?.toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{a.company}</p>
                <p className="truncate text-xs text-muted">{a.position}</p>
              </div>
              <div className="text-right">
                <p
                  className={`text-xs font-medium ${
                    late || soon ? "text-rose-600 dark:text-rose-400" : "text-fg"
                  }`}
                >
                  {late ? `late · ${relativeDays(a[dateField])}` : relativeDays(a[dateField])}
                </p>
                <p className="text-[11px] text-muted">{formatDate(a[dateField])}</p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}