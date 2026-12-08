import { ChevronLeft, ChevronRight } from "lucide-react";

const btn =
  "grid size-9 place-items-center rounded-lg border border-line text-sm text-muted transition " +
  "hover:bg-surface-2 hover:text-fg disabled:pointer-events-none disabled:opacity-40";

// "Showing 11–20 of 34"   [<] 1 2 3 4 [>]
export default function Pagination({ page, pages, total, limit, onChange }) {
  if (total === 0) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  // The page numbers to show: all of them if few, otherwise the current one and its neighbours
  const numbers = Array.from({ length: pages }, (_, i) => i + 1).filter(
    (n) => pages <= 7 || n === 1 || n === pages || Math.abs(n - page) <= 1
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3">
      <p className="text-sm text-muted">
        Showing <span className="font-medium text-fg">{from}–{to}</span> of{" "}
        <span className="font-medium text-fg">{total}</span>
      </p>

      <div className="flex items-center gap-1.5">
        <button className={btn} onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
          <ChevronLeft className="size-4" />
        </button>
        {numbers.map((n, i) => (
          <span key={n} className="flex items-center gap-1.5">
            {i > 0 && n - numbers[i - 1] > 1 && <span className="px-1 text-muted">…</span>}
            <button
              onClick={() => onChange(n)}
              className={
                n === page
                  ? "grid size-9 place-items-center rounded-lg bg-brand text-sm font-semibold text-brand-fg"
                  : btn
              }
              aria-current={n === page ? "page" : undefined}
            >
              {n}
            </button>
          </span>
        ))}
        <button className={btn} onClick={() => onChange(page + 1)} disabled={page >= pages} aria-label="Next page">
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}