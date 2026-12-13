import { useEffect, useMemo, useState } from "react";
import { AlarmClock, BellRing, CalendarClock, MessagesSquare, Search, Trophy, X } from "lucide-react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useBoard, useMoveApplication } from "../hooks/useBoard";
import BoardColumn from "../components/board/BoardColumn";
import { CardBody } from "../components/board/BoardCard";
import { STATUSES, TYPES } from "../lib/constants";
import { daysUntil } from "../lib/dates";
import { ui } from "../lib/ui";

// Which column is this id in? (an id is either a column name or a card _id)
const findColumn = (columns, id) =>
  id in columns ? id : Object.keys(columns).find((key) => columns[key].some((a) => a._id === id));

export default function BoardPage() {
  const { data, isPending, isError, error } = useBoard();
  const move = useMoveApplication();

  // A local copy of the board that we can change while dragging
  const [columns, setColumns] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [startColumn, setStartColumn] = useState(null);

  // When the server data changes (and we're not dragging), copy it
  useEffect(() => {
    if (data && !activeId) setColumns(data);
  }, [data, activeId]);

  // The mouse must move 5px before a drag starts → a simple click still opens the card
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }) // drag with the keyboard too
  );

  const activeCard = activeId && columns
    ? Object.values(columns).flat().find((a) => a._id === activeId)
    : null;

  const onDragStart = ({ active }) => {
    setActiveId(active.id);
    setStartColumn(findColumn(columns, active.id));
  };

  // While moving over ANOTHER column: move the card there immediately (so the others make room)
  const onDragOver = ({ active, over }) => {
    if (!over) return;
    const from = findColumn(columns, active.id);
    const to = findColumn(columns, over.id);
    if (!from || !to || from === to) return;

    setColumns((prev) => {
      const card = prev[from].find((a) => a._id === active.id);
      const target = prev[to];
      const overIndex = target.findIndex((a) => a._id === over.id);
      const index = overIndex >= 0 ? overIndex : target.length; // over the column itself → at the end
      return {
        ...prev,
        [from]: prev[from].filter((a) => a._id !== active.id),
        [to]: [...target.slice(0, index), { ...card, status: to }, ...target.slice(index)],
      };
    });
  };

  // Dropped: final place inside the column, then tell the server
  const onDragEnd = ({ active, over }) => {
    const column = findColumn(columns, active.id);
    setActiveId(null);
    if (!over || !column) return setColumns(data); // dropped outside → cancel

    let list = columns[column];
    const oldIndex = list.findIndex((a) => a._id === active.id);
    const overIndex = list.findIndex((a) => a._id === over.id);
    if (overIndex >= 0 && overIndex !== oldIndex) list = arrayMove(list, oldIndex, overIndex);

    const next = { ...columns, [column]: list };
    const index = list.findIndex((a) => a._id === active.id);
    const original = data[startColumn].findIndex((a) => a._id === active.id);

    setColumns(next);
    if (column === startColumn && index === original) return; // nothing changed → no request
    move.mutate({ id: active.id, status: column, index, columns: next });
  };

  const onDragCancel = () => {
    setActiveId(null);
    setColumns(data);
  };

  const all = useMemo(() => (columns ? Object.values(columns).flat() : []), [columns]);
  const total = all.length;

  // Filters (search + type). While filtering, drag & drop is off: positions would be wrong.
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const filtering = Boolean(search.trim() || type);
  const matches = (a) => {
    const q = search.trim().toLowerCase();
    const text = `${a.company} ${a.position} ${a.location ?? ""}`.toLowerCase();
    return (!q || text.includes(q)) && (!type || a.type === type);
  };

  // "Needs attention" counters at the top
  const inDays = (iso, min, max) => {
    const d = daysUntil(iso);
    return d !== null && d >= min && d <= max;
  };
  const attention = [
    { icon: CalendarClock, one: "deadline this week", many: "deadlines this week",
      count: all.filter((a) => ["wishlist", "applied"].includes(a.status) && inDays(a.deadline, 0, 7)).length },
    { icon: AlarmClock, one: "deadline passed", many: "deadlines passed", tone: "danger",
      count: all.filter((a) => a.status === "wishlist" && inDays(a.deadline, -9999, -1)).length },
    { icon: BellRing, one: "follow-up due", many: "follow-ups due", tone: "warning",
      count: all.filter((a) => ["applied", "interview"].includes(a.status) && inDays(a.followUpAt, -9999, 0)).length },
    { icon: MessagesSquare, one: "interview", many: "interviews", count: columns?.interview?.length ?? 0 },
    { icon: Trophy, one: "offer", many: "offers", count: columns?.offer?.length ?? 0 },
  ].filter((x) => x.count > 0);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Board</h1>
          <p className="mt-1 text-sm text-muted">
            {isPending
              ? "Loading…"
              : filtering
                ? "Filtered view · clear the filters to drag cards"
                : `${total} application${total === 1 ? "" : "s"} · drag a card to move it to the next stage`}
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter cards…"
              className="h-9 w-48 rounded-xl border border-line bg-surface pl-9 pr-3 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
              aria-label="Filter cards"
            />
          </div>
          <div className="flex rounded-xl border border-line bg-surface p-0.5 text-xs font-medium">
            {[{ value: "", label: "All" }, ...TYPES].map((t) => (
              <button
                key={t.value}
                onClick={() => setType(t.value)}
                className={`rounded-lg px-2.5 py-1.5 transition ${type === t.value ? "bg-brand-soft text-brand" : "text-muted hover:text-fg"}`}
              >
                {t.value === "working-student" ? "Part-time" : t.label}
              </button>
            ))}
          </div>
          {filtering && (
            <button onClick={() => { setSearch(""); setType(""); }} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-muted hover:text-fg">
              <X className="size-3.5" /> Clear
            </button>
          )}
        </div>
      </div>

      {/* What needs attention right now */}
      {attention.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-2">
          {attention.map(({ icon: Icon, one, many, count, tone }) => (
            <span
              key={one}
              className={
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 " +
                (tone === "danger"
                  ? "bg-rose-500/10 text-rose-700 ring-rose-500/20 dark:text-rose-300"
                  : tone === "warning"
                    ? "bg-amber-500/10 text-amber-800 ring-amber-500/25 dark:text-amber-300"
                    : "bg-surface text-fg ring-line")
              }
            >
              <Icon className="size-3.5" /> <b className="tabular-nums">{count}</b> {count === 1 ? one : many}
            </span>
          ))}
        </div>
      )}

      {isError && <p className={ui.alert}>{error.message}</p>}
      {move.isError && <p className={`${ui.alert} mb-4`}>Couldn't move the card: {move.error.message}</p>}

      {isPending && (
        <div className="flex gap-3 overflow-hidden">
          {STATUSES.map((s) => (
            <div key={s.value} className="h-80 min-w-[200px] flex-1 animate-pulse rounded-2xl bg-surface-2/60" />
          ))}
        </div>
      )}

      {columns && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={onDragStart}
          onDragOver={onDragOver}
          onDragEnd={onDragEnd}
          onDragCancel={onDragCancel}
        >
          {/* 5 columns side by side; scroll sideways on small screens */}
          <div className="-mx-2 flex gap-3 overflow-x-auto px-2 pb-4">
            {STATUSES.map((s) => (
              <BoardColumn
                key={s.value}
                status={s}
                applications={(columns[s.value] ?? []).filter(matches)}
                total={(columns[s.value] ?? []).length}
                filtering={filtering}
              />
            ))}
          </div>

          {/* The "ghost" card that follows the mouse */}
          <DragOverlay>{activeCard && <CardBody application={activeCard} dragging />}</DragOverlay>
        </DndContext>
      )}
    </div>
  );
}
