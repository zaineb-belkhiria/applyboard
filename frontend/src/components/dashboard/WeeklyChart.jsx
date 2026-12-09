import { useState } from "react";

const short = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

// Vertical bars: applications sent per week (8 weeks). One series → one colour, no legend.
export default function WeeklyChart({ perWeek }) {
  const [hovered, setHovered] = useState(null);
  const max = Math.max(1, ...perWeek.map((w) => w.count));

  return (
    <div>
      <div className="relative ml-6 flex h-44 items-end gap-2 border-b border-line">
        {/* One faint guide line at the top value */}
        <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-line" />
        <span className="absolute -left-6 -top-2 w-5 text-right text-[11px] text-muted tabular-nums">{max}</span>

        {perWeek.map((w, i) => (
          <div
            key={w.week}
            className="relative flex h-full flex-1 items-end"
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          >
            <div
              className={`w-full rounded-t-[4px] bg-brand transition-all duration-500 ${
                hovered !== null && hovered !== i ? "opacity-40" : ""
              }`}
              style={{ height: `${(w.count / max) * 100}%`, minHeight: w.count ? 4 : 0 }}
            />
            {/* Tooltip. The last 2 bars open it to the left so it stays inside the box */}
            {hovered === i && (
              <span className={`absolute bottom-full z-10 mb-2 whitespace-nowrap ${
                i >= perWeek.length - 2 ? "right-0" : "left-1/2 -translate-x-1/2"
              } rounded-lg border border-line bg-surface px-2.5 py-1 text-xs shadow-card`}>
                Week of {short(w.week)}: <b className="tabular-nums">{w.count}</b> sent
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="ml-6 mt-2 flex gap-2">
        {perWeek.map((w, i) => (
          <span key={w.week} className="flex-1 text-center text-[11px] text-muted">
            {i === perWeek.length - 1 ? "Now" : short(w.week)}
          </span>
        ))}
      </div>
    </div>
  );
}