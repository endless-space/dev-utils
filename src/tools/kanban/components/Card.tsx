// src/tools/kanban/components/Card.tsx
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@/lib/utils";
import { useKanbanStore } from "../store";
import { formatRelativeTime } from "../utils";
import type { KanbanCard } from "../types";
import { CardEditor } from "./CardEditor";

const PRIORITY_STYLES = {
  high: {
    color: "#EF4444",
    bg: "bg-red-500/12.5",
    text: "text-red-500",
    label: "High",
  },
  medium: {
    color: "#F59E0B",
    bg: "bg-amber-500/12.5",
    text: "text-amber-500",
    label: "Medium",
  },
  low: {
    color: "#22C55E",
    bg: "bg-green-500/12.5",
    text: "text-green-500",
    label: "Low",
  },
} as const;

interface CardProps {
  card: KanbanCard;
  columnId: string;
}

export function Card({ card, columnId }: CardProps) {
  const editingCardId = useKanbanStore((s) => s.editingCardId);
  const setEditingCardId = useKanbanStore((s) => s.setEditingCardId);
  const isEditing = editingCardId === card.id;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: "card", columnId },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const p = PRIORITY_STYLES[card.priority];

  if (isEditing) {
    return <CardEditor card={card} style={style} ref={setNodeRef} />;
  }

  return (
    <div
      ref={setNodeRef}
      style={{ ...style, borderLeft: `3px solid ${p.color}` }}
      className={cn(
        "cursor-pointer rounded bg-input-bg p-2.5 transition-colors",
        isDragging && "opacity-50",
      )}
      {...attributes}
      {...listeners}
      onClick={() => setEditingCardId(card.id)}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-xs font-medium text-foreground">
          {card.title}
        </span>
        <span
          className={cn(
            "shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold",
            p.bg,
            p.text,
          )}
        >
          {p.label}
        </span>
      </div>
      <p className="mt-1.5 text-[10px] text-text-tertiary">
        {formatRelativeTime(card.created_at)}
      </p>
    </div>
  );
}
