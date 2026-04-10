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
  moveColumn: (columnId: string, toIndex: number) => void;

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

      moveColumn: (columnId, toIndex) => {
        const board = get().board;
        const columns = [...board.columns];
        const fromIndex = columns.findIndex((c) => c.id === columnId);
        if (fromIndex === -1) return;

        const [moved] = columns.splice(fromIndex, 1);
        const clampedIndex = Math.min(toIndex, columns.length);
        columns.splice(clampedIndex, 0, moved);

        set({
          board: {
            ...board,
            columns: columns.map((col, i) => ({ ...col, sort_order: i * 100 })),
            updated_at: new Date().toISOString(),
          },
        });
      },

      setSearchQuery: (query) => set({ searchQuery: query }),
      setFilterPriority: (priority) => set({ filterPriority: priority }),
      setEditingCardId: (id) => set({ editingCardId: id }),
    }),
    { name: "dev-utils-kanban" },
  ),
);
