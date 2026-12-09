import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useNavigate } from "react-router-dom";
import { CalendarClock, MapPin } from "lucide-react";
import { typeLabel } from "../../lib/constants";
import { daysUntil, relativeDays } from "../../lib/dates";

// The card's look. Used in the column AND in the "ghost" that follows the mouse.
export function CardBody({ application: a, dragging = false }) {
  const days = daysUntil(a.deadline);
  const urgent = days !== null && days >= 0 && days <= 3 && ["wishlist", "applied"].includes(a.status);

  return (
    <div
      className={
        "rounded-xl border border-line bg-surface p-3.5 shadow-card transition " +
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
          <span className="inline-flex items-center gap-1 text-muted">
            <MapPin className="size-3" /> {a.location.split(",")[0]}
          </span>
        )}
        {a.deadline && (
          <span
            className={
              "ml-auto inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium " +
              (urgent ? "bg-rose-500/10 text-rose-600 dark:text-rose-400" : "text-muted")
            }
          >
            <CalendarClock className="size-3" /> {relativeDays(a.deadline)}
          </span>
        )}
      </div>
    </div>
  );
}

// The draggable version in the column
export default function BoardCard({ application }) {
  const navigate = useNavigate();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: application._id,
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
      className={`cursor-grab touch-none active:cursor-grabbing ${isDragging ? "opacity-30" : ""}`}
    >
      <CardBody application={application} />
    </div>
  );
}