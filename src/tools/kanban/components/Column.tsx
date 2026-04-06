// src/tools/kanban/components/Column.tsx
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { useKanbanStore } from "../store";
import { getColumnColor } from "../utils";
import type { KanbanColumn } from "../types";
import { Card } from "./Card";

interface ColumnProps {
  column: KanbanColumn;
  columnIndex: number;
}

export function Column({ column, columnIndex }: ColumnProps) {
  const { setNodeRef } = useDroppable({ id: column.id });
  const searchQuery = useKanbanStore((s) => s.searchQuery);
  const filterPriority = useKanbanStore((s) => s.filterPriority);
  const addCard = useKanbanStore((s) => s.addCard);
  const setEditingCardId = useKanbanStore((s) => s.setEditingCardId);

  const colColor = getColumnColor(columnIndex);

  const filteredCards = column.cards.filter((card) => {
    const matchesSearch =
      !searchQuery ||
      card.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = !filterPriority || card.priority === filterPriority;
    return matchesSearch && matchesPriority;
  });

  function handleAddCard() {
    const cardId = addCard(column.id, "New card");
    setEditingCardId(cardId);
  }

  return (
    <div
      ref={setNodeRef}
      className="flex min-w-[260px] flex-col rounded-md border border-border-alt bg-surface"
    >
      {/* Column Header */}
      <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
        <div className="flex items-center gap-2">
          <div
            className="h-2 w-2 rounded-sm"
            style={{ backgroundColor: colColor }}
          />
          <span className="text-[13px] font-semibold text-foreground">
            {column.name}
          </span>
          <span className="text-[11px] text-text-tertiary">
            {column.cards.length}
          </span>
        </div>
        <button
          onClick={handleAddCard}
          className="text-text-tertiary hover:text-foreground"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Cards Area */}
      <SortableContext
        items={filteredCards.map((c) => c.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex flex-1 flex-col gap-1.5 overflow-y-auto p-2">
          {filteredCards.map((card) => (
            <Card key={card.id} card={card} columnId={column.id} />
          ))}

          {/* Add Card Button */}
          <button
            onClick={handleAddCard}
            className="flex h-8 shrink-0 items-center justify-center gap-1.5 rounded border border-border-alt text-xs text-text-tertiary hover:bg-white/5"
          >
            <Plus className="h-3.5 w-3.5" />
            Add card
          </button>
        </div>
      </SortableContext>
    </div>
  );
}
