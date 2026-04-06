// src/tools/kanban/__tests__/utils.test.ts
import { describe, it, expect } from "vitest";
import {
  formatRelativeTime,
  validateBoardJson,
  getColumnColor,
} from "../utils";
import type { KanbanBoard } from "../types";

describe("formatRelativeTime", () => {
  it('returns "just now" for less than 1 minute', () => {
    const now = new Date();
    expect(formatRelativeTime(now.toISOString())).toBe("just now");
  });

  it("formats minutes", () => {
    const date = new Date(Date.now() - 5 * 60 * 1000);
    expect(formatRelativeTime(date.toISOString())).toBe("5m ago");
  });

  it("formats hours", () => {
    const date = new Date(Date.now() - 3 * 60 * 60 * 1000);
    expect(formatRelativeTime(date.toISOString())).toBe("3h ago");
  });

  it("formats days", () => {
    const date = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    expect(formatRelativeTime(date.toISOString())).toBe("2d ago");
  });
});

describe("validateBoardJson", () => {
  const validBoard: KanbanBoard = {
    id: "board-1",
    name: "Test",
    columns: [{ id: "col-1", name: "To Do", sort_order: 0, cards: [] }],
    updated_at: "2024-01-01T00:00:00Z",
  };

  it("accepts valid board JSON", () => {
    const result = validateBoardJson(JSON.stringify(validBoard));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.board.id).toBe("board-1");
    }
  });

  it("rejects invalid JSON", () => {
    const result = validateBoardJson("not json");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBeTruthy();
    }
  });

  it("rejects missing columns array", () => {
    const result = validateBoardJson('{"id":"1","name":"X"}');
    expect(result.ok).toBe(false);
  });

  it("rejects column without id", () => {
    const bad = { ...validBoard, columns: [{ name: "X", cards: [] }] };
    const result = validateBoardJson(JSON.stringify(bad));
    expect(result.ok).toBe(false);
  });
});

describe("getColumnColor", () => {
  it("returns color by index", () => {
    expect(getColumnColor(0)).toBe("#6366F1");
    expect(getColumnColor(1)).toBe("#F59E0B");
    expect(getColumnColor(2)).toBe("#22C55E");
  });

  it("cycles through colors", () => {
    expect(getColumnColor(8)).toBe(getColumnColor(0));
  });
});
