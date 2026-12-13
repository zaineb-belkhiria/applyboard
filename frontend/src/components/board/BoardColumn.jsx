import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import BoardCard from "./BoardCard";
import QuickAdd from "./QuickAdd";

export default function BoardColumn({ status, applications, total, filtering = false }) {
  // The column itself is a drop zone (needed to drop into an EMPTY column)
  const { setNodeRef, isOver } = useDroppable({ id: status.value, disabled: filtering });

  return (
    <section className="flex min-w-[200px] flex-1 flex-col rounded-2xl border border-line bg-surface-2/40">
      <header className="flex items-center gap-2 px-4 pb-2 pt-3.5">
        <span className={`size-2 rounded-full ${status.dot}`} />
        <h2 className="text-sm font-semibold">{status.label}</h2>
        <span className="ml-auto rounded-full bg-surface px-2 py-0.5 text-xs font-medium text-muted ring-1 ring-line tabular-nums">
          {filtering ? `${applications.length}/${total}` : applications.length}
        </span>
      </header>

      <SortableContext id={status.value} items={applications.map((a) => a._id)} strategy={verticalListSortingStrategy}>
        <div
          ref={setNodeRef}
          className={
            "flex min-h-40 flex-1 flex-col gap-2.5 rounded-b-2xl p-2.5 transition " +
            (isOver ? "bg-brand-soft/60" : "")
          }
        >
          {applications.map((a) => (
            <BoardCard key={a._id} application={a} dragDisabled={filtering} />
          ))}
          {applications.length === 0 && (
            <div className="grid min-h-20 flex-1 place-items-center rounded-xl border border-dashed border-line text-xs text-muted">
              {filtering ? "No match" : "Drop here"}
            </div>
          )}
          {!filtering && <QuickAdd status={status.value} />}
        </div>
      </SortableContext>
    </section>
  );
}
