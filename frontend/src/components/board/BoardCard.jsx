import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useNavigate } from "react-router-dom";
import { AlarmClock, BellRing, CalendarClock, FileCheck2, MapPin, MessagesSquare, Sparkles } from "lucide-react";
import { typeLabel } from "../../lib/constants";
import { daysUntil, relativeDays } from "../../lib/dates";

// What needs attention on this card? → at most one alert, the most urgent
function alertFor(a) {
  const deadline = daysUntil(a.deadline);
  const followUp = daysUntil(a.followUpAt);
  const interview = daysUntil(a.interviewAt);
  if (a.status === "interview" && interview !== null && interview >= 0 && interview <= 7)
    return { icon: MessagesSquare, text: interview === 0 ? "Interview today" : `Interview ${relativeDays(a.interviewAt)}`, tone: "info" };
  if (a.status === "wishlist" && deadline !== null && deadline < 0)
    return { icon: AlarmClock, text: "Deadline passed", tone: "danger" };
  if (["wishlist", "applied"].includes(a.status) && deadline !== null && deadline <= 3)
    return { icon: CalendarClock, text: deadline === 0 ? "Due today" : `Due ${relativeDays(a.deadline)}`, tone: "danger" };
  if (["applied", "interview"].includes(a.status) && followUp !== null && followUp <= 0)
    return { icon: BellRing, text: followUp === 0 ? "Follow up today" : `Follow up (${-followUp}d late)`, tone: "warning" };
  return null;
}

const TONES = {
  danger: "bg-rose-500/10 text-rose-700 ring-rose-500/20 dark:text-rose-300",
  warning: "bg-amber-500/10 text-amber-800 ring-amber-500/25 dark:text-amber-300",
  info: "bg-sky-500/10 text-sky-700 ring-sky-500/25 dark:text-sky-300",
};

// The match score from the AI analysis, if there is one
function MatchBadge({ score }) {
  const tone = score >= 70 ? "bg-brand-soft text-brand ring-brand/25" : score >= 45 ? "bg-surface-2 text-fg ring-line" : "bg-surface-2 text-muted ring-line";
  return (
    <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-semibold ring-1 ${tone}`} title="AI match score">
      <Sparkles className="size-3" /> {score}
    </span>
  );
}

// The card's look. Used in the column AND in the "ghost" that follows the mouse.
export function CardBody({ application: a, dragging = false }) {
  const alert = alertFor(a);
  const score = a.analysis?.score;
  const docs = a.checklist ?? [];
  const docsDone = docs.filter((d) => d.done).length;

  return (
    <div
      className={
        "rounded-xl border bg-surface p-3.5 shadow-card transition " +
        (alert?.tone === "danger" ? "border-rose-500/30 " : "border-line ") +
        (dragging ? "rotate-2 scale-[1.03] shadow-xl ring-2 ring-brand/40" : "hover:border-brand/40")
      }
    >
      <div className="flex items-start gap-3">
        <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-2 text-sm font-semibold ring-1 ring-line">
          {a.company[0]?.toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{a.company}</p>
          <p className="truncate text-xs text-muted">{a.position}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
        <span className="rounded-md bg-surface-2 px-1.5 py-0.5 font-medium text-muted">{typeLabel(a.type)}</span>
        {a.location && (
          <span className="inline-flex min-w-0 items-center gap-1 text-muted">
            <MapPin className="size-3 shrink-0" /> <span className="truncate">{a.location.split(",")[0]}</span>
          </span>
        )}
        {(docs.length > 0 || score != null) && (
          <span className="ml-auto flex items-center gap-1.5">
            {docs.length > 0 && (
              <span
                className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium ${docsDone === docs.length ? "text-brand" : "text-muted"}`}
                title={`${docsDone} of ${docs.length} documents ready`}
              >
                <FileCheck2 className="size-3" /> {docsDone}/{docs.length}
              </span>
            )}
            {score != null && <MatchBadge score={score} />}
          </span>
        )}
      </div>

      {alert ? (
        <p className={`mt-2.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium ring-1 ${TONES[alert.tone]}`}>
          <alert.icon className="size-3" /> {alert.text}
        </p>
      ) : (
        a.deadline && ["wishlist", "applied"].includes(a.status) && (
          <p className="mt-2.5 inline-flex items-center gap-1 text-[11px] text-muted">
            <CalendarClock className="size-3" /> Deadline {relativeDays(a.deadline)}
          </p>
        )
      )}
    </div>
  );
}

// The draggable version in the column (dragging is off while the board is filtered)
export default function BoardCard({ application, dragDisabled = false }) {
  const navigate = useNavigate();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: application._id,
    disabled: dragDisabled,
  });

  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => navigate(`/applications/${application._id}`)}
      // While dragging, the card stays as an empty "slot" (the ghost follows the mouse)
      className={`${dragDisabled ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"} touch-none ${isDragging ? "opacity-30" : ""}`}
    >
      <CardBody application={application} />
    </div>
  );
}
