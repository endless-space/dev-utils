// src/tools/kanban/utils.ts
import type { KanbanBoard } from "./types";

export const COLUMN_COLORS = [
  "#6366F1", // indigo
  "#F59E0B", // amber
  "#22C55E", // green
  "#EF4444", // red
  "#8B5CF6", // violet
  "#06B6D4", // cyan
  "#EC4899", // pink
  "#F97316", // orange
];

export function getColumnColor(index: number): string {
  return COLUMN_COLORS[index % COLUMN_COLORS.length];
}

export function formatRelativeTime(dateStr: string): string {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diffMs / 60000);

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export type ValidateResult =
  | { ok: true; board: KanbanBoard }
  | { ok: false; error: string };

export function validateBoardJson(json: string): ValidateResult {
  try {
    const data = JSON.parse(json);

    if (!data || typeof data !== "object") {
      return { ok: false, error: "Invalid JSON structure" };
    }
    if (typeof data.id !== "string" || typeof data.name !== "string") {
      return { ok: false, error: "Missing board id or name" };
    }
    if (!Array.isArray(data.columns)) {
      return { ok: false, error: "Missing columns array" };
    }
    for (const col of data.columns) {
      if (typeof col.id !== "string" || typeof col.name !== "string") {
        return { ok: false, error: "Invalid column: missing id or name" };
      }
      if (!Array.isArray(col.cards)) {
        return {
          ok: false,
          error: `Column "${col.name}" missing cards array`,
        };
      }
    }

    return { ok: true, board: data as KanbanBoard };
  } catch {
    return { ok: false, error: "Invalid JSON format" };
  }
}
