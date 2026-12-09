import { useEffect, useState } from "react";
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
import { STATUSES } from "../lib/constants";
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

  const total = columns ? Object.values(columns).flat().length : 0;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Board</h1>
        <p className="mt-1 text-sm text-muted">
          {isPending ? "Loading…" : `${total} application${total === 1 ? "" : "s"} · drag a card to move it to the next stage`}
        </p>
      </div>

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
              <BoardColumn key={s.value} status={s} applications={columns[s.value] ?? []} />
            ))}
          </div>

          {/* The "ghost" card that follows the mouse */}
          <DragOverlay>{activeCard && <CardBody application={activeCard} dragging />}</DragOverlay>
        </DndContext>
      )}
    </div>
  );
}