// src/tools/kanban/components/CardEditor.tsx
import { useState } from "react";
import { Trash2, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useKanbanStore } from "../store";
import { formatRelativeTime } from "../utils";
import type { KanbanCard } from "../types";

const PRIORITY_CONFIG = {
  high: {
    color: "#EF4444",
    bg: "bg-red-500/10",
    activeBg: "bg-red-500/12.5",
    activeBorder: "border-red-500",
  },
  medium: {
    color: "#F59E0B",
    bg: "bg-amber-500/10",
    activeBg: "bg-amber-500/12.5",
    activeBorder: "border-amber-500/25",
  },
  low: {
    color: "#22C55E",
    bg: "bg-green-500/10",
    activeBg: "bg-green-500/12.5",
    activeBorder: "border-green-500/25",
  },
} as const;

interface CardEditorProps {
  card: KanbanCard;
  style: React.CSSProperties;
  ref: React.Ref<HTMLDivElement>;
}

export function CardEditor({ card, style, ref }: CardEditorProps) {
  const [title, setTitle] = useState(card.title);
  const [priority, setPriority] = useState(card.priority);
  const updateCard = useKanbanStore((s) => s.updateCard);
  const deleteCard = useKanbanStore((s) => s.deleteCard);
  const setEditingCardId = useKanbanStore((s) => s.setEditingCardId);

  function handleSave() {
    const trimmed = title.trim();
    if (trimmed) {
      updateCard(card.id, { title: trimmed, priority });
    }
    setEditingCardId(null);
  }

  function handleDelete() {
    deleteCard(card.id);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") handleSave();
    if (e.key === "Escape") setEditingCardId(null);
  }

  return (
    <div
      ref={ref}
      style={style}
      className="rounded-md border border-accent bg-input-bg p-2.5"
    >
      <div className="flex flex-col gap-2">
        <div className="flex flex-col gap-1">
          <span className="text-[9px] font-semibold uppercase tracking-wider text-text-tertiary">
            Title
          </span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            className="h-7 w-full rounded border border-accent bg-input-bg px-2 text-xs text-foreground outline-none"
            autoFocus
          />
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[9px] font-semibold uppercase tracking-wider text-text-tertiary">
            Priority
          </span>
          {(["low", "medium", "high"] as const).map((p) => {
            const cfg = PRIORITY_CONFIG[p];
            const isActive = priority === p;
            return (
              <button
                key={p}
                onClick={() => setPriority(p)}
                className={cn(
                  "flex h-[22px] items-center rounded px-2 text-[10px] font-semibold capitalize",
                  isActive
                    ? cn(cfg.activeBg, "border", cfg.activeBorder)
                    : cn(
                        cfg.bg,
                        "border border-transparent opacity-50 hover:opacity-75",
                      ),
                )}
                style={{ color: cfg.color }}
              >
                {p}
              </button>
            );
          })}
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-text-tertiary">
            Created {formatRelativeTime(card.created_at)}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleDelete}
              className="flex h-[26px] items-center gap-1 rounded bg-red-500/10 px-2 text-[10px] font-medium text-red-500 hover:bg-red-500/20"
            >
              <Trash2 className="h-3 w-3" />
              Delete
            </button>
            <button
              onClick={handleSave}
              className="flex h-[26px] items-center gap-1 rounded bg-accent px-2.5 text-[10px] font-semibold text-white hover:bg-accent/90"
            >
              <Check className="h-3 w-3" />
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
