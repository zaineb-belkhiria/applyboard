import { useState } from "react";
import { STATUSES } from "../../lib/constants";

// Horizontal bars: how many applications are in each stage.
// Every bar is labelled with its name and number, so colour is never the only clue.
// Hovering a row fades the others, to compare one stage with the rest.
export default function PipelineChart({ byStatus, total }) {
  const [hovered, setHovered] = useState(null);
  const max = Math.max(1, ...Object.values(byStatus));

  return (
    <ul className="space-y-3">
      {STATUSES.map((s) => {
        const count = byStatus[s.value] ?? 0;
        const share = total ? Math.round((count / total) * 100) : 0;
        return (
          <li
            key={s.value}
            className="grid grid-cols-[110px_1fr_70px] items-center gap-3 text-sm"
            onMouseEnter={() => setHovered(s.value)}
            onMouseLeave={() => setHovered(null)}
          >
            <span className="flex items-center gap-2">
              <span className={`size-2 rounded-full ${s.dot}`} />
              {s.label}
            </span>
            <div className="h-7 rounded-md bg-surface-2/70">
              <div
                className={`h-full rounded-md bg-brand transition-all duration-500 ${
                  hovered && hovered !== s.value ? "opacity-40" : ""
                }`}
                style={{ width: `${(count / max) * 100}%`, minWidth: count ? 6 : 0 }}
              />
            </div>
            <span className="text-right tabular-nums">
              <b className="font-semibold">{count}</b> <span className="text-xs text-muted">{share}%</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}