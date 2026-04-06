# Kanban 看板任务管理工具设计

## 概述

为 dev-utils 添加看板任务管理工具。基于 SQLite + tauri-plugin-sql + @dnd-kit，实现多列拖拽排序、任务管理。用户面向单看板（单默认看板），底层 schema 支持多看板以为未来扩展。

批量排序通过整数 sort_order 字段。

搜索和筛选在后端 SQL 层面。

其他所有搜索通过 rust::command。

无后端处理。

所有逻辑在 store 内 React，使用。

## 数据库设计

### 表结构

````sql
CREATE TABLE boards (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    color       TEXT DEFAULT '#A855F7',
    sort_order  INTEGER NOT NULL,
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE columns (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    board_id    INTEGER NOT NULL REFERENCES boards(id),
    name        TEXT NOT NULL,
    sort_order  INTEGER NOT NULL,
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE cards (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    column_id   INTEGER NOT NULL REFERENCES columns(id),
    title       TEXT NOT NULL,
    description TEXT DEFAULT '',
    priority   TEXT DEFAULT 'medium',
    due_date   TEXT,
    sort_order  INTEGER NOT NULL,
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT NOT NULL DEFAULT (datetime('now')
);

CREATE TABLE tags (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL UNIQUE,
    color       TEXT DEFAULT '#71717A'
);

CREATE TABLE card_tags (
    card_id     INTEGER NOT NULL REFERENCES cards(id),
    tag_id     INTEGER NOT NULL REFERENCES tags(id),
    PRIMARY KEY (card_id, tag_id)
atif);

### 索引



- `boards`: 需 `sort_order` 做看板排列
 - `columns`: `索引 `(board_id, sort_order)` 做看板内列排列
 - `cards`: 猢引 (column_id, sort_order)` 做列内卡片排列, - `card_tags`: 索引 (card_id, tag_id)` 方便按标签查卡片

 - `tags`: 在 `name` 上 UNIQUE 知名唯一性

 - `cards.priority`: 优先级筛选
 - `cards.due_date`: 戥期期筛选

 - `columns.board_id`: 外键列查任务时

 - `cards.column_id`: 外键列查任务时列（拖拽后更新）

### 拖拽排序策略

 `@dnd-kit`。

拖拽时前端先算好所有受影响卡 card 的新 `sort_order`（整数），通过 `invoke` 一次性批量更新。

例如：把 card 从 位置 3 拖到位置 5：

- card 4: `sort_order = 4`
- card 5: `sort_order = 5`

前端算好后后一次 `invoke('reorder_cards', [4, 5, 3, 4, 5])` → 后端用事务更新：

`UPDATE cards SET sort_order = CASE WHEN id = ? END`

无额外映射。简单可靠。

### Tauri Commands（Rust 侧）

```rust
#[tauri::command]
fn list_boards() -> Result<Vec<Board>, String> { /* ... */ }

#[tauri::command]
fn create_board(name: String, color: String) -> Result<Board, String> { /* ... */ }

#[tauri::command]
fn delete_board(id: i64) -> Result<(), String> { /* ... */ }

#[tauri::command]
fn get_columns(board_id: i64) -> Result<Vec<Column>, String> { /* ... */ }

#[tauri::command]
fn create_column(board_id: i64, name: String, sort_order: i32) -> Result<Column, String> { /* ... */ }

#[tauri::command]
fn delete_column(id: i64) -> Result<(), String> { /* ... */ }

#[tauri::command]
fn get_cards(column_id: i64) -> Result<Vec<Card>, String> { /* ... */ }

#[tauri::command]
fn create_card(column_id: i64, title: String, sort_order: i32) -> Result<Card, String> { /* ... */ }

#[tauri::command]
fn update_card(id: i64, title: Option<String>, description: Option<String>, priority: Option<String>, due_date: Option<String>) -> Result<Card, String> { /* ... */ }

#[tauri::command]
fn delete_card(id: i64) -> Result<(), String> { /* ... */ }

#[tauri::command]
fn reorder_cards(card_ids: Vec<i64>, column_id: Option<i64>) -> Result<(), String> { /* ... */ }

#[tauri::command]
fn move_card(card_id: i64, to_column_id: i64, to_sort_order: i32) -> Result<(), String> { /* ... */ }

#[tauri::command]
fn search_cards(query: String, tag_ids: Vec<i64>, priority: Option<String>) -> Result<Vec<Card>, String> { /* SQL LIKE '%query%' OR tag filtering */ }

// Tags
#[tauri::command]
fn list_tags() -> Result<Vec<Tag>, String> { /* ... */ }

#[tauri::command]
fn create_tag(name: String, color: String) -> Result<Tag, String> { /* ... */ }

#[tauri::command]
fn set_card_tags(card_id: i64, tag_ids: Vec<i64>) -> Result<(), String> { /* ... */ }
````

### 前端架构

```
src/tools/kanban/
├── index.tsx                # 页面入口
├── store.ts                 # Zustand store
├── types.ts               # TypeScript 类型定义
├── components/
│   ├── BoardHeader.tsx     # 看板标题 + 搜索 + 緻加列按钮
│   ├── KanbanBoard.tsx     # 拖拽区域主体
│   ├── Column.tsx         # 单列
│   ├── Card.tsx           # 任务卡片
│   ├── CardModal.tsx      # 任务详情弹窗
│   └── EmptyState.tsx      # 空状态
└── __tests__/
    ├── store.test.ts
    └── types.test.ts
```

### Store 设计

```typescript
interface KanbanStore {
  activeBoardId: number | null;
  boards: Board[];
  columns: Column[];
  cards: Card[];
  tags: Tag[];
  searchQuery: string;
  filterTags: number[];
  filterPriority: string | null;

  loadInitialData: () => Promise<void>;
  selectBoard: (id: number) => Promise<void>;

  createColumn: (name: string) => Promise<void>;
  deleteColumn: (id: number) => Promise<void>;

  createCard: (columnId: number, title: string) => Promise<void>;
  updateCard: (id: number, updates: Partial<Card>) => Promise<void>;
  deleteCard: (id: number) => Promise<void>;
  moveCard: (
    cardId: number,
    toColumnId: number,
    toIndex: number,
  ) => Promise<void>;

  searchCards: (query: string) => Promise<void>;

  // Tag management
  createTag: (name: string, color: string) => Promise<void>;
  setCardTags: (cardId: number, tagIds: number[]) => Promise<void>;
}
```

### UI 布局

```
┌─ KanbanTool ────────────────────────────────────────────────────┐
│ BoardHeader                                                  │
│ [看板名 ▼] [🔍 搜索...] [筛选] [+ 新列]            │
├──────────────────────────────────────────────────────────────┤
│ KanbanBoard (水平滚动)                                      │
│ ┌──────────┬──────────┬──────────┬──────────┐           │
│ │  To Do   │ In Prog  │  Done   │ + Add  │           │
│ │          │          │          │         │           │
│ │ [card1]  │ [card4]  │ [card7]  │         │           │
│ │ [card2]  │ [card5]  │         │         │           │
│ │ [card3]  │ [card6]  │         │         │           │
│ │ + Add   │          │         │         │           │
│ └──────────┴──────────┴──────────┴──────────┘           │
└──────────────────────────────────────────────────────────────┘
```

### 验证方案

```bash
pnpm build && pnpm lint && pnpm test -- --run
   # 构建/lint/测试通过
 pnpm tauri dev` 手动验证：
    # 默认看板和 3 列（待办/进行中/已完成））
    # 拖拽排序实时生效
 (拖拽时 UI 即时更新)
     # 搜索筛选实时过滤
 (SQL 层面)
     # 任务详情弹窗完整（标题/描述/优先级/标签/日期)
     # 主题切换正常
```
