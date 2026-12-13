import { CheckCircle2, Circle } from "lucide-react";
import { ui } from "../../lib/ui";

// "Profile 4/6 complete": what is still missing
export default function Completeness({ profile }) {
  const checks = [
    { label: "Headline", done: Boolean(profile.headline) },
    { label: "Location", done: Boolean(profile.location) },
    { label: "At least one link", done: Object.values(profile.links ?? {}).some(Boolean) },
    { label: "Target roles", done: profile.targetRoles?.length > 0 },
    { label: "CV added", done: (profile.cvText ?? "").trim().length >= 100 },
    { label: "Skills from your CV", done: profile.skills?.length > 0 },
  ];
  const done = checks.filter((c) => c.done).length;
  const percent = Math.round((done / checks.length) * 100);

  return (
    <section className={`${ui.card} p-6`}>
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-semibold">Profile strength</h2>
        <span className="text-sm font-semibold tabular-nums text-brand">{percent}%</span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full bg-brand transition-all duration-700" style={{ width: `${percent}%` }} />
      </div>
      <ul className="mt-4 space-y-2 text-sm">
        {checks.map((c) => (
          <li key={c.label} className={`flex items-center gap-2 ${c.done ? "text-fg" : "text-muted"}`}>
            {c.done ? <CheckCircle2 className="size-4 text-brand" /> : <Circle className="size-4" />} {c.label}
          </li>
        ))}
      </ul>
    </section>
  );
}
