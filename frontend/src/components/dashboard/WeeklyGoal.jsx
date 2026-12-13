import { useState } from "react";
import { Flame, Minus, Plus, Target } from "lucide-react";
import { useUpdateProfile } from "../../hooks/useAi";

// "3 / 5 sent this week" + a streak, with − / + to change the goal
export default function WeeklyGoal({ goal, thisWeek, streak, perWeek = [] }) {
  const update = useUpdateProfile();
  const [draft, setDraft] = useState(null); // the goal shown while saving
  const shown = draft ?? goal;
  const percent = Math.min(100, Math.round((thisWeek / shown) * 100));
  const done = thisWeek >= shown;

  const change = (delta) => {
    const next = Math.min(50, Math.max(1, shown + delta));
    setDraft(next);
    update.mutate({ weeklyGoal: next }, { onSettled: () => setDraft(null) });
  };

  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <p className="text-4xl font-semibold tracking-tight tabular-nums">
          {thisWeek}
          <span className="text-lg text-muted"> / {shown}</span>
        </p>
        <div className="flex items-center gap-1 rounded-xl border border-line p-0.5">
          <button onClick={() => change(-1)} disabled={shown <= 1} className="grid size-7 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg disabled:opacity-40" aria-label="Lower the goal">
            <Minus className="size-3.5" />
          </button>
          <span className="px-1 text-xs text-muted">goal</span>
          <button onClick={() => change(1)} disabled={shown >= 50} className="grid size-7 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg disabled:opacity-40" aria-label="Raise the goal">
            <Plus className="size-3.5" />
          </button>
        </div>
      </div>
      <p className="mt-1 text-sm text-muted">applications sent this week</p>

      <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-brand transition-all duration-700" style={{ width: `${percent}%` }} />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="inline-flex items-center gap-1.5 text-muted">
          <Target className="size-4" />
          {done ? "Goal reached, well done!" : `${shown - thisWeek} more to reach your goal`}
        </span>
        <span className={`inline-flex items-center gap-1.5 font-medium ${streak > 0 ? "text-amber-600 dark:text-amber-400" : "text-muted"}`}>
          <Flame className="size-4" /> {streak} week{streak === 1 ? "" : "s"} streak
        </span>
      </div>

      {/* The last 8 weeks against the goal: a filled bar = goal reached that week */}
      {perWeek.length > 0 && (
        <div className="mt-8 border-t border-line pt-5">
          <p className="mb-3 text-xs font-medium text-muted">Last 8 weeks · dashed line = your goal</p>
          <div className="relative flex h-28 items-end gap-2">
            <div
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-muted/50"
              style={{ bottom: `${Math.min(100, (shown / Math.max(shown, ...perWeek.map((w) => w.count))) * 100)}%` }}
            />
            {perWeek.map((w, i) => {
              const max = Math.max(shown, ...perWeek.map((x) => x.count));
              const reached = w.count >= shown;
              return (
                <div key={w.week} className="flex h-full flex-1 flex-col justify-end" title={`${w.count} sent${i === perWeek.length - 1 ? " this week" : ""}`}>
                  <div
                    className={`w-full rounded-t-[4px] ${reached ? "bg-brand" : "bg-brand/30"}`}
                    style={{ height: `${(w.count / max) * 100}%`, minHeight: w.count ? 4 : 2 }}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] text-muted">
            <span>8 weeks ago</span>
            <span>This week</span>
          </div>
        </div>
      )}
    </div>
  );
}
