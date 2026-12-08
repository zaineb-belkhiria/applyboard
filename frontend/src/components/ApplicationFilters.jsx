import { Search, X } from "lucide-react";
import { STATUSES, TYPES } from "../lib/constants";

const select =
  "h-10 rounded-xl border border-line bg-surface px-3 text-sm text-fg outline-none transition " +
  "focus:border-brand focus:ring-4 focus:ring-brand/15";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "deadline", label: "Deadline (soonest)" },
  { value: "company", label: "Company A–Z" },
];

// The search bar + 3 menus. It only DISPLAYS the values; the page owns them (in the URL).
export default function ApplicationFilters({ search, onSearch, status, type, sort, onChange, onClear, hasFilters }) {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-3">
      <div className="relative min-w-[220px] flex-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search company, position or city…"
          className={`${select} w-full pl-10`}
          aria-label="Search"
        />
      </div>

      <select className={select} value={status} onChange={(e) => onChange("status", e.target.value)} aria-label="Status">
        <option value="">All statuses</option>
        {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
      </select>

      <select className={select} value={type} onChange={(e) => onChange("type", e.target.value)} aria-label="Type">
        <option value="">All types</option>
        {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
      </select>

      <select className={select} value={sort} onChange={(e) => onChange("sort", e.target.value)} aria-label="Sort">
        {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>

      {hasFilters && (
        <button onClick={onClear} className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-muted hover:bg-surface-2 hover:text-fg">
          <X className="size-4" /> Clear
        </button>
      )}
    </div>
  );
}