import { BriefcaseBusiness } from "lucide-react";

export default function Logo({ subtitle = true }) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-lg shadow-emerald-600/25">
        <BriefcaseBusiness className="size-5" strokeWidth={2.2} />
      </div>
      <div className="leading-tight">
        <p className="text-[15px] font-semibold tracking-tight text-fg">ApplyBoard</p>
        {subtitle && <p className="text-xs text-muted">Internships in Germany</p>}
      </div>
    </div>
  );
}
