# Kanban Task Board Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Kanban task board tool with drag-and-drop card management across columns, persisted to localStorage via Zustand.

**Architecture:** Pure frontend tool following existing tool pattern (registry → lazy component → Zustand store). Uses @dnd-kit for card drag-and-drop within and across columns. Data persisted to localStorage via Zustand persist middleware. No Rust/Tauri changes.

**Tech Stack:** React 19, Zustand 5 (with persist middleware), @dnd-kit/core + @dnd-kit/sortable + @dnd-kit/utilities, Tailwind CSS 4, TypeScript 6, Vitest 4

---

## File Structure

| File                                          | Action | Purpose                                                                      |
| --------------------------------------------- | ------ | ---------------------------------------------------------------------------- |
| `src/tools/kanban/types.ts`                   | Create | TypeScript type definitions                                                  |
| `src/tools/kanban/utils.ts`                   | Create | Pure utility functions (relative time, JSON validation, column colors)       |
| `src/tools/kanban/store.ts`                   | Create | Zustand store with persist middleware                                        |
| `src/tools/kanban/components/Card.tsx`        | Create | Single task card (draggable, shows title + priority + time)                  |
| `src/tools/kanban/components/CardEditor.tsx`  | Create | Inline card editing form (title input, priority buttons, save/delete)        |
| `src/tools/kanban/components/Column.tsx`      | Create | Single column (droppable, header with dot/name/count, card list, add button) |
| `src/tools/kanban/components/BoardHeader.tsx` | Create | Toolbar (search input, priority filter, import/export, add column)           |
| `src/tools/kanban/components/KanbanBoard.tsx` | Create | DnD context wrapper + horizontal column layout                               |
| `src/tools/kanban/index.tsx`                  | Create | Page entry point (default export)                                            |
| `src/tools/kanban/__tests__/utils.test.ts`    | Create | Utils unit tests                                                             |
| `src/tools/kanban/__tests__/store.test.ts`    | Create | Store unit tests                                                             |
| `src/tools/registry.ts`                       | Modify | Register kanban tool                                                         |
| `src/tools/__tests__/registry.test.ts`        | Modify | Update tool count                                                            |

---

## Task 1: Install @dnd-kit Dependencies

**Files:**

- Modify: `package.json`, `pnpm-lock.yaml`

- [ ] **Step 1: Install @dnd-kit packages**

```bash
pnpm add @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
```

- [ ] **Step 2: Verify TypeScript compilation**

```bash
pnpm build
```

Expected: Build succeeds

- [ ] **Step 3: Commit**

```bash
git add package.json pnpm-lock.yaml
git commit -m "chore: add @dnd-kit dependencies for kanban drag-and-drop"
```

---

## Task 2: Create Type Definitions

**Files:**

- Create: `src/tools/kanban/types.ts`

- [ ] **Step 1: Create types.ts**

```typescript
// src/tools/kanban/types.ts
export interface KanbanCard {
  id: string;
  title: string;
  priority: "low" | "medium" | "high";
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface KanbanColumn {
  id: string;
  name: string;
  sort_order: number;
  cards: KanbanCard[];
}

export interface KanbanBoard {
  id: string;
  name: string;
  columns: KanbanColumn[];
  updated_at: string;
}
```

- [ ] **Step 2: Verify compilation**

```bash
pnpm build
```

Expected: Build succeeds

- [ ] **Step 3: Commit**

```bash
git add src/tools/kanban/types.ts
git commit -m "feat(kanban): add TypeScript type definitions"
```

---

## Task 3: Create Utility Functions + Tests

**Files:**

- Create: `src/tools/kanban/__tests__/utils.test.ts`
- Create: `src/tools/kanban/utils.ts`

- [ ] **Step 1: Write the failing test**

```typescript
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
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
pnpm test -- --run src/tools/kanban/__tests__/utils.test.ts
```

Expected: FAIL — `Cannot find module '../utils'`

- [ ] **Step 3: Create utils.ts**

```typescript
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
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
pnpm test -- --run src/tools/kanban/__tests__/utils.test.ts
```

Expected: All tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/tools/kanban/utils.ts src/tools/kanban/__tests__/utils.test.ts
git commit -m "feat(kanban): add utility functions with tests"
```

---

## Task 4: Create Zustand Store + Tests

**Files:**

- Create: `src/tools/kanban/__tests__/store.test.ts`
- Create: `src/tools/kanban/store.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// src/tools/kanban/__tests__/store.test.ts
import { describe, it, expect, beforeEach } from "vitest";
import { useKanbanStore } from "../store";
import type { KanbanBoard } from "../types";

const TEST_BOARD: KanbanBoard = {
  id: "test-board",
  name: "Test Board",
  columns: [
    {
      id: "col-todo",
      name: "To Do",
      sort_order: 0,
      cards: [
        {
          id: "card-1",
          title: "Fix login bug",
          priority: "high",
          sort_order: 0,
          created_at: "2024-01-01T00:00:00Z",
          updated_at: "2024-01-01T00:00:00Z",
        },
        {
          id: "card-2",
          title: "Write docs",
          priority: "low",
          sort_order: 100,
          created_at: "2024-01-01T00:00:00Z",
          updated_at: "2024-01-01T00:00:00Z",
        },
      ],
    },
    {
      id: "col-progress",
      name: "In Progress",
      sort_order: 100,
      cards: [
        {
          id: "card-3",
          title: "Dark mode",
          priority: "medium",
          sort_order: 0,
          created_at: "2024-01-01T00:00:00Z",
          updated_at: "2024-01-01T00:00:00Z",
        },
      ],
    },
    {
      id: "col-done",
      name: "Done",
      sort_order: 200,
      cards: [],
    },
  ],
  updated_at: "2024-01-01T00:00:00Z",
};

beforeEach(() => {
  useKanbanStore.setState({
    board: JSON.parse(JSON.stringify(TEST_BOARD)),
    searchQuery: "",
    filterPriority: null,
    editingCardId: null,
  });
});

describe("kanban store — columns", () => {
  it("adds a new column", () => {
    useKanbanStore.getState().addColumn("Review");
    const cols = useKanbanStore.getState().board.columns;
    expect(cols).toHaveLength(4);
    expect(cols[3].name).toBe("Review");
    expect(cols[3].sort_order).toBe(300);
  });

  it("deletes a column and its cards", () => {
    useKanbanStore.getState().deleteColumn("col-todo");
    const cols = useKanbanStore.getState().board.columns;
    expect(cols).toHaveLength(2);
    expect(cols.find((c) => c.id === "col-todo")).toBeUndefined();
  });

  it("renames a column", () => {
    useKanbanStore.getState().renameColumn("col-todo", "Backlog");
    const col = useKanbanStore
      .getState()
      .board.columns.find((c) => c.id === "col-todo");
    expect(col?.name).toBe("Backlog");
  });
});

describe("kanban store — cards", () => {
  it("adds a card and returns its id", () => {
    const cardId = useKanbanStore.getState().addCard("col-todo", "New task");
    expect(cardId).toBeTruthy();
    const col = useKanbanStore
      .getState()
      .board.columns.find((c) => c.id === "col-todo");
    expect(col?.cards).toHaveLength(3);
    const newCard = col?.cards.find((c) => c.id === cardId);
    expect(newCard?.title).toBe("New task");
    expect(newCard?.priority).toBe("medium");
  });

  it("updates a card title and priority", () => {
    useKanbanStore
      .getState()
      .updateCard("card-1", { title: "Fixed!", priority: "low" });
    const card = useKanbanStore
      .getState()
      .board.columns.flatMap((c) => c.cards)
      .find((c) => c.id === "card-1");
    expect(card?.title).toBe("Fixed!");
    expect(card?.priority).toBe("low");
  });

  it("deletes a card", () => {
    useKanbanStore.getState().deleteCard("card-1");
    const cards = useKanbanStore
      .getState()
      .board.columns.flatMap((c) => c.cards);
    expect(cards.find((c) => c.id === "card-1")).toBeUndefined();
  });

  it("reorders cards within the same column", () => {
    useKanbanStore.getState().moveCard("card-2", "col-todo", 0);
    const col = useKanbanStore
      .getState()
      .board.columns.find((c) => c.id === "col-todo");
    expect(col?.cards[0].id).toBe("card-2");
    expect(col?.cards[1].id).toBe("card-1");
  });

  it("moves a card to a different column", () => {
    useKanbanStore.getState().moveCard("card-1", "col-done", 0);
    const todo = useKanbanStore
      .getState()
      .board.columns.find((c) => c.id === "col-todo");
    const done = useKanbanStore
      .getState()
      .board.columns.find((c) => c.id === "col-done");
    expect(todo?.cards.find((c) => c.id === "card-1")).toBeUndefined();
    expect(done?.cards[0].id).toBe("card-1");
  });

  it("clamps insert index when moving beyond array length", () => {
    useKanbanStore.getState().moveCard("card-1", "col-done", 999);
    const done = useKanbanStore
      .getState()
      .board.columns.find((c) => c.id === "col-done");
    expect(done?.cards).toHaveLength(1);
    expect(done?.cards[0].id).toBe("card-1");
  });
});

describe("kanban store — search/filter/edit", () => {
  it("sets search query", () => {
    useKanbanStore.getState().setSearchQuery("bug");
    expect(useKanbanStore.getState().searchQuery).toBe("bug");
  });

  it("sets filter priority", () => {
    useKanbanStore.getState().setFilterPriority("high");
    expect(useKanbanStore.getState().filterPriority).toBe("high");
  });

  it("clears editingCardId on delete", () => {
    useKanbanStore.getState().setEditingCardId("card-1");
    useKanbanStore.getState().deleteCard("card-1");
    expect(useKanbanStore.getState().editingCardId).toBeNull();
  });
});

describe("kanban store — import/export", () => {
  it("exports board as JSON string", () => {
    const json = useKanbanStore.getState().exportBoard();
    const parsed = JSON.parse(json);
    expect(parsed.id).toBe("test-board");
    expect(parsed.columns).toHaveLength(3);
  });

  it("imports valid board JSON", () => {
    const newBoard = {
      id: "imported",
      name: "Imported Board",
      columns: [{ id: "c1", name: "A", sort_order: 0, cards: [] }],
      updated_at: "2024-06-01T00:00:00Z",
    };
    useKanbanStore.getState().importBoard(JSON.stringify(newBoard));
    expect(useKanbanStore.getState().board.id).toBe("imported");
  });

  it("ignores invalid board JSON on import", () => {
    useKanbanStore.getState().importBoard("bad json");
    expect(useKanbanStore.getState().board.id).toBe("test-board");
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
pnpm test -- --run src/tools/kanban/__tests__/store.test.ts
```

Expected: FAIL — `Cannot find module '../store'`

- [ ] **Step 3: Create store.ts**

```typescript
// src/tools/kanban/store.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { KanbanBoard, KanbanCard, KanbanColumn } from "./types";
import { validateBoardJson } from "./utils";

const DEFAULT_COLUMNS: Omit<KanbanColumn, "id">[] = [
  { name: "To Do", sort_order: 0, cards: [] },
  { name: "In Progress", sort_order: 100, cards: [] },
  { name: "Done", sort_order: 200, cards: [] },
];

function createDefaultBoard(): KanbanBoard {
  return {
    id: crypto.randomUUID(),
    name: "My Board",
    columns: DEFAULT_COLUMNS.map((col) => ({
      ...col,
      id: crypto.randomUUID(),
    })),
    updated_at: new Date().toISOString(),
  };
}

interface KanbanStore {
  board: KanbanBoard;
  searchQuery: string;
  filterPriority: "low" | "medium" | "high" | null;
  editingCardId: string | null;

  exportBoard: () => string;
  importBoard: (json: string) => void;

  addColumn: (name: string) => void;
  deleteColumn: (id: string) => void;
  renameColumn: (id: string, name: string) => void;

  addCard: (columnId: string, title: string) => string;
  updateCard: (
    cardId: string,
    updates: Partial<Pick<KanbanCard, "title" | "priority">>,
  ) => void;
  deleteCard: (cardId: string) => void;
  moveCard: (cardId: string, toColumnId: string, toIndex: number) => void;

  setSearchQuery: (query: string) => void;
  setFilterPriority: (priority: "low" | "medium" | "high" | null) => void;
  setEditingCardId: (id: string | null) => void;
}

export const useKanbanStore = create<KanbanStore>()(
  persist(
    (set, get) => ({
      board: createDefaultBoard(),
      searchQuery: "",
      filterPriority: null,
      editingCardId: null,

      exportBoard: () => JSON.stringify(get().board, null, 2),

      importBoard: (json: string) => {
        const result = validateBoardJson(json);
        if (result.ok) {
          set({ board: result.board, editingCardId: null });
        }
      },

      addColumn: (name) => {
        const board = get().board;
        const maxOrder = board.columns.reduce(
          (max, col) => Math.max(max, col.sort_order),
          -1,
        );
        set({
          board: {
            ...board,
            columns: [
              ...board.columns,
              {
                id: crypto.randomUUID(),
                name,
                sort_order: maxOrder + 100,
                cards: [],
              },
            ],
            updated_at: new Date().toISOString(),
          },
        });
      },

      deleteColumn: (id) => {
        const board = get().board;
        set({
          board: {
            ...board,
            columns: board.columns.filter((col) => col.id !== id),
            updated_at: new Date().toISOString(),
          },
        });
      },

      renameColumn: (id, name) => {
        const board = get().board;
        set({
          board: {
            ...board,
            columns: board.columns.map((col) =>
              col.id === id ? { ...col, name } : col,
            ),
            updated_at: new Date().toISOString(),
          },
        });
      },

      addCard: (columnId, title) => {
        const board = get().board;
        const now = new Date().toISOString();
        const column = board.columns.find((c) => c.id === columnId);
        if (!column) return "";

        const maxOrder = column.cards.reduce(
          (max, card) => Math.max(max, card.sort_order),
          -1,
        );
        const cardId = crypto.randomUUID();
        const newCard: KanbanCard = {
          id: cardId,
          title,
          priority: "medium",
          sort_order: maxOrder + 100,
          created_at: now,
          updated_at: now,
        };
        set({
          board: {
            ...board,
            columns: board.columns.map((col) =>
              col.id === columnId
                ? { ...col, cards: [...col.cards, newCard] }
                : col,
            ),
            updated_at: now,
          },
        });
        return cardId;
      },

      updateCard: (cardId, updates) => {
        const board = get().board;
        const now = new Date().toISOString();
        set({
          board: {
            ...board,
            columns: board.columns.map((col) => ({
              ...col,
              cards: col.cards.map((card) =>
                card.id === cardId
                  ? { ...card, ...updates, updated_at: now }
                  : card,
              ),
            })),
            updated_at: now,
          },
        });
      },

      deleteCard: (cardId) => {
        const board = get().board;
        const now = new Date().toISOString();
        set({
          board: {
            ...board,
            columns: board.columns.map((col) => ({
              ...col,
              cards: col.cards.filter((card) => card.id !== cardId),
            })),
            updated_at: now,
          },
          editingCardId:
            get().editingCardId === cardId ? null : get().editingCardId,
        });
      },

      moveCard: (cardId, toColumnId, toIndex) => {
        const board = get().board;
        const now = new Date().toISOString();

        let sourceCard: KanbanCard | undefined;
        let sourceColumnId: string | undefined;

        for (const col of board.columns) {
          const found = col.cards.find((c) => c.id === cardId);
          if (found) {
            sourceCard = found;
            sourceColumnId = col.id;
            break;
          }
        }
        if (!sourceCard || !sourceColumnId) return;

        const columnsWithoutCard = board.columns.map((col) =>
          col.id === sourceColumnId
            ? { ...col, cards: col.cards.filter((c) => c.id !== cardId) }
            : col,
        );

        const updatedCard = { ...sourceCard, updated_at: now };
        const finalColumns = columnsWithoutCard.map((col) => {
          if (col.id !== toColumnId) return col;
          const newCards = [...col.cards];
          const clampedIndex = Math.min(toIndex, newCards.length);
          newCards.splice(clampedIndex, 0, updatedCard);
          return {
            ...col,
            cards: newCards.map((c, i) => ({ ...c, sort_order: i * 100 })),
          };
        });

        set({
          board: { ...board, columns: finalColumns, updated_at: now },
        });
      },

      setSearchQuery: (query) => set({ searchQuery: query }),
      setFilterPriority: (priority) => set({ filterPriority: priority }),
      setEditingCardId: (id) => set({ editingCardId: id }),
    }),
    { name: "dev-utils-kanban" },
  ),
);
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
pnpm test -- --run src/tools/kanban/__tests__/store.test.ts
```

Expected: All tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/tools/kanban/store.ts src/tools/kanban/__tests__/store.test.ts
git commit -m "feat(kanban): add Zustand store with persist and tests"
```

---

## Task 5: Create Card + CardEditor Components

**Files:**

- Create: `src/tools/kanban/components/Card.tsx`
- Create: `src/tools/kanban/components/CardEditor.tsx`

- [ ] **Step 1: Create CardEditor.tsx**

The inline card editing form. Displays when a card's id matches `editingCardId` in the store.

```tsx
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
```

- [ ] **Step 2: Create Card.tsx**

Single task card. Uses `useSortable` from @dnd-kit. Shows priority color bar, title, priority badge, and relative time. Click to enter edit mode.

```tsx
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
```

- [ ] **Step 3: Verify build**

```bash
pnpm build
```

Expected: Build succeeds

- [ ] **Step 4: Commit**

```bash
git add src/tools/kanban/components/Card.tsx src/tools/kanban/components/CardEditor.tsx
git commit -m "feat(kanban): add Card and CardEditor components"
```

---

## Task 6: Create Column Component

**Files:**

- Create: `src/tools/kanban/components/Column.tsx`

- [ ] **Step 1: Create Column.tsx**

Single column with header (colored dot, name, card count, add button), sortable card list, and "Add card" footer button. Uses `useDroppable` from @dnd-kit so cards can be dropped on the column.

```tsx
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
```

- [ ] **Step 2: Verify build**

```bash
pnpm build
```

Expected: Build succeeds

- [ ] **Step 3: Commit**

```bash
git add src/tools/kanban/components/Column.tsx
git commit -m "feat(kanban): add Column component with droppable and filter"
```

---

## Task 7: Create BoardHeader Component

**Files:**

- Create: `src/tools/kanban/components/BoardHeader.tsx`

- [ ] **Step 1: Create BoardHeader.tsx**

Toolbar with search input, priority filter select, import/export buttons, and add column button. Import uses a hidden file input. Export downloads JSON file. Add column uses `window.prompt()`.

```tsx
// src/tools/kanban/components/BoardHeader.tsx
import { useRef } from "react";
import { Search, Download, Upload, Plus } from "lucide-react";
import { useKanbanStore } from "../store";
import { validateBoardJson } from "../utils";

export function BoardHeader() {
  const searchQuery = useKanbanStore((s) => s.searchQuery);
  const filterPriority = useKanbanStore((s) => s.filterPriority);
  const setSearchQuery = useKanbanStore((s) => s.setSearchQuery);
  const setFilterPriority = useKanbanStore((s) => s.setFilterPriority);
  const addColumn = useKanbanStore((s) => s.addColumn);
  const exportBoard = useKanbanStore((s) => s.exportBoard);
  const importBoard = useKanbanStore((s) => s.importBoard);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleExport() {
    const json = exportBoard();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kanban-board.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportClick() {
    fileInputRef.current?.click();
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const json = event.target?.result as string;
      const result = validateBoardJson(json);
      if (!result.ok) {
        alert(`Import failed: ${result.error}`);
        return;
      }
      if (window.confirm("Import will replace current board data. Continue?")) {
        importBoard(json);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function handleAddColumn() {
    const name = prompt("Column name:", "New Column");
    if (name?.trim()) {
      addColumn(name.trim());
    }
  }

  return (
    <div className="flex items-center gap-2 rounded-md border border-border-alt bg-surface px-3 py-2">
      {/* Search */}
      <div className="flex items-center gap-2 rounded border border-border-alt bg-input-bg px-2.5 py-1.5">
        <Search className="h-3.5 w-3.5 text-text-tertiary" />
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search..."
          className="w-36 bg-transparent text-xs text-foreground outline-none placeholder:text-text-tertiary"
        />
      </div>

      {/* Priority Filter */}
      <select
        value={filterPriority ?? ""}
        onChange={(e) =>
          setFilterPriority(
            (e.target.value as "low" | "medium" | "high") || null,
          )
        }
        className="h-8 rounded border border-border-alt bg-input-bg px-2 text-xs text-foreground outline-none"
      >
        <option value="">All priorities</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Hidden file input for import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Import */}
      <button
        onClick={handleImportClick}
        className="flex h-8 items-center gap-1.5 rounded border border-border-alt px-3 text-xs text-text-secondary hover:bg-white/5"
      >
        <Upload className="h-3.5 w-3.5" />
        Import
      </button>

      {/* Export */}
      <button
        onClick={handleExport}
        className="flex h-8 items-center gap-1.5 rounded border border-border-alt px-3 text-xs text-text-secondary hover:bg-white/5"
      >
        <Download className="h-3.5 w-3.5" />
        Export
      </button>

      {/* Add Column */}
      <button
        onClick={handleAddColumn}
        className="flex h-8 items-center gap-1.5 rounded bg-accent px-3 text-xs font-medium text-white hover:bg-accent/90"
      >
        <Plus className="h-3.5 w-3.5" />
        Add Column
      </button>
    </div>
  );
}
```

- [ ] **Step 2: Verify build**

```bash
pnpm build
```

Expected: Build succeeds

- [ ] **Step 3: Commit**

```bash
git add src/tools/kanban/components/BoardHeader.tsx
git commit -m "feat(kanban): add BoardHeader with search, filter, import/export"
```

---

## Task 8: Create KanbanBoard Component (DnD Integration)

**Files:**

- Create: `src/tools/kanban/components/KanbanBoard.tsx`

- [ ] **Step 1: Create KanbanBoard.tsx**

Wraps all columns in a `DndContext`. Handles `onDragOver` for cross-column card moves and `onDragEnd` for same-column reorder. Uses `closestCorners` collision detection.

```tsx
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
```

- [ ] **Step 2: Verify build**

```bash
pnpm build
```

Expected: Build succeeds

- [ ] **Step 3: Commit**

```bash
git add src/tools/kanban/components/KanbanBoard.tsx
git commit -m "feat(kanban): add KanbanBoard with DnD context and cross-column drag"
```

---

## Task 9: Create Page Entry + Register in Tool Registry

**Files:**

- Create: `src/tools/kanban/index.tsx`
- Modify: `src/tools/registry.ts`
- Modify: `src/tools/__tests__/registry.test.ts`

- [ ] **Step 1: Create index.tsx (page entry point)**

```tsx
// src/tools/kanban/index.tsx
import { BoardHeader } from "./components/BoardHeader";
import { KanbanBoard } from "./components/KanbanBoard";

export default function KanbanTool() {
  return (
    <div className="flex h-full flex-col gap-2 p-2">
      <BoardHeader />
      <KanbanBoard />
    </div>
  );
}
```

- [ ] **Step 2: Register in tool registry**

Add to `src/tools/registry.ts`:

1. Add import at the top:

```typescript
import { Kanban } from "lucide-react";
```

(Lucide already imported — add `Kanban` to the existing destructured imports)

2. Add entry to the `tools` array, after the `base64` entry:

```typescript
{
  id: "kanban",
  name: "Kanban Board",
  icon: Kanban,
  description: "Task board with drag & drop",
  path: "/kanban",
  component: lazy(() => import("@/tools/kanban")),
},
```

- [ ] **Step 3: Update registry test**

In `src/tools/__tests__/registry.test.ts`, update the tool count assertion from 5 to 6 (or whatever the current count is + 1):

```typescript
it("has N tools registered", () => {
  expect(tools).toHaveLength(6); // was 5, now 6 with kanban
});
```

- [ ] **Step 4: Verify build + tests**

```bash
pnpm build && pnpm test -- --run
```

Expected: Build succeeds, all tests pass

- [ ] **Step 5: Commit**

```bash
git add src/tools/kanban/index.tsx src/tools/registry.ts src/tools/__tests__/registry.test.ts
git commit -m "feat(kanban): register kanban board tool in app registry"
```

---

## Task 10: Build & Lint Verification

**Files:** None (verification only)

- [ ] **Step 1: Run full test suite**

```bash
pnpm test -- --run
```

Expected: All tests pass (utils, store, registry)

- [ ] **Step 2: Run lint**

```bash
pnpm lint
```

Expected: No errors

- [ ] **Step 3: Run build**

```bash
pnpm build
```

Expected: Build succeeds with no type errors

- [ ] **Step 4: Run format check**

```bash
pnpm format:check
```

Expected: All files formatted correctly. If not, run `pnpm format` and amend.

- [ ] **Step 5: Manual verification checklist**

```bash
pnpm tauri dev
```

Verify:

- [ ] Kanban Board appears in sidebar with kanban icon
- [ ] Default 3 columns: To Do / In Progress / Done
- [ ] Add card via "+" in column header or "Add card" footer
- [ ] Click card opens inline editor (title, priority, delete, save)
- [ ] Drag card within column to reorder
- [ ] Drag card across columns
- [ ] Search filters cards by title
- [ ] Priority filter dropdown works
- [ ] Export downloads JSON file
- [ ] Import loads JSON file (with confirmation)
- [ ] Refresh page — data persists (localStorage)
- [ ] Theme toggle works (dark/light)

---

## Self-Review

### 1. Spec Coverage

| Spec Requirement                                         | Task                            |
| -------------------------------------------------------- | ------------------------------- |
| TypeScript types (KanbanCard, KanbanColumn, KanbanBoard) | Task 2                          |
| Default 3 columns (To Do / In Progress / Done)           | Task 4 (createDefaultBoard)     |
| Zustand store + persist to localStorage                  | Task 4                          |
| Column CRUD (add/rename/delete)                          | Task 4 (store), Task 7 (add UI) |
| Card CRUD (add/update/delete)                            | Task 4 (store), Task 5 (UI)     |
| Card drag-and-drop (within + cross-column)               | Task 8                          |
| Search (title filter)                                    | Task 7 (BoardHeader)            |
| Priority filter                                          | Task 7 (BoardHeader)            |
| Export to JSON file                                      | Task 7 (BoardHeader)            |
| Import from JSON file (with confirmation)                | Task 7 (BoardHeader)            |
| Card design: priority color bar + badge + time           | Task 5 (Card)                   |
| Inline card editor: title + priority + delete + save     | Task 5 (CardEditor)             |
| Column design: colored dot + name + count + add          | Task 6 (Column)                 |

**Gaps:** Column rename/delete UI not implemented (store supports it, UI deferred to v2). Keyboard shortcuts (Enter/Delete/Escape/Arrows) partially covered — Escape cancels edit, Enter saves in CardEditor. Arrow key card movement deferred to v2.

### 2. Placeholder Scan

No TBD, TODO, or placeholder patterns found. All code blocks contain complete implementations.

### 3. Type Consistency

- `KanbanCard.id`, `KanbanColumn.id`, `KanbanBoard.id` — all `string`, used consistently with `crypto.randomUUID()`
- `addCard` returns `string` (card ID) — matches usage in Column's `handleAddCard`
- `PRIORITY_CONFIG` / `PRIORITY_STYLES` keys match `"low" | "medium" | "high"` — consistent across Card and CardEditor
- `moveCard(cardId: string, toColumnId: string, toIndex: number)` — matches call sites in KanbanBoard
- Store actions use same type imports from `./types` — no mismatches
