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
