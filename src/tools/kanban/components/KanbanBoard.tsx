// src/tools/kanban/components/KanbanBoard.tsx
import {
  DndContext,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core";
import { useKanbanStore } from "../store";
import { Column } from "./Column";

export function KanbanBoard() {
  const board = useKanbanStore((s) => s.board);
  const moveCard = useKanbanStore((s) => s.moveCard);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
  );

  function findColumnId(id: string): string | undefined {
    if (board.columns.some((c) => c.id === id)) return id;
    for (const col of board.columns) {
      if (col.cards.some((c) => c.id === id)) return col.id;
    }
    return undefined;
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeColId = findColumnId(activeId);
    const overColId = findColumnId(overId);

    if (!activeColId || !overColId || activeColId === overColId) return;

    // Cross-column move
    const overColumn = board.columns.find((c) => c.id === overColId);
    if (!overColumn) return;

    const overCardIndex = overColumn.cards.findIndex((c) => c.id === overId);
    const insertIndex =
      overCardIndex >= 0 ? overCardIndex : overColumn.cards.length;

    moveCard(activeId, overColId, insertIndex);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeColId = findColumnId(activeId);
    const overColId = findColumnId(overId);

    if (!activeColId || !overColId) return;
    if (activeColId !== overColId) return; // cross-column already handled

    const column = board.columns.find((c) => c.id === activeColId);
    if (!column) return;

    const oldIndex = column.cards.findIndex((c) => c.id === activeId);
    const newIndex = column.cards.findIndex((c) => c.id === overId);

    if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
      moveCard(activeId, activeColId, newIndex);
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-3 overflow-x-auto">
        {board.columns.map((col, index) => (
          <Column key={col.id} column={col} columnIndex={index} />
        ))}
      </div>
    </DndContext>
  );
}
