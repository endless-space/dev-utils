// src/tools/kanban/components/Column.tsx
import { useState, useRef, useEffect } from "react";
import {
  useSortable,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Plus } from "lucide-react";
import { useKanbanStore } from "../store";
import { getColumnColor } from "../utils";
import type { KanbanColumn } from "../types";
import { Card } from "./Card";

interface ColumnProps {
  column: KanbanColumn;
  columnIndex: number;
}

export function Column({ column, columnIndex }: ColumnProps) {
  const searchQuery = useKanbanStore((s) => s.searchQuery);
  const filterPriority = useKanbanStore((s) => s.filterPriority);
  const addCard = useKanbanStore((s) => s.addCard);
  const setEditingCardId = useKanbanStore((s) => s.setEditingCardId);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: { type: "column" },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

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
      style={style}
      className={`flex min-w-[260px] flex-1 flex-col rounded-md border border-border-alt bg-surface ${isDragging ? "opacity-50" : ""}`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
        <div className="flex items-center gap-2">
          <button
            className="cursor-grab text-text-tertiary hover:text-foreground active:cursor-grabbing"
            {...attributes}
            {...listeners}
          >
            <GripVertical className="h-4 w-4" />
          </button>
          <div
            className="h-2 w-2 rounded-sm"
            style={{ backgroundColor: colColor }}
          />
          <EditableTitle columnId={column.id} name={column.name} />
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

function EditableTitle({ columnId, name }: { columnId: string; name: string }) {
  const renameColumn = useKanbanStore((s) => s.renameColumn);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(name);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) inputRef.current?.focus();
  }, [isEditing]);

  function commit() {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== name) {
      renameColumn(columnId, trimmed);
    } else {
      setDraft(name);
    }
    setIsEditing(false);
  }

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") {
            setDraft(name);
            setIsEditing(false);
          }
        }}
        className="w-24 rounded border border-border bg-input-bg px-1.5 py-0.5 text-[13px] font-semibold text-foreground outline-none"
      />
    );
  }

  return (
    <span
      className="cursor-text text-[13px] font-semibold text-foreground"
      onDoubleClick={() => {
        setDraft(name);
        setIsEditing(true);
      }}
    >
      {name}
    </span>
  );
}
