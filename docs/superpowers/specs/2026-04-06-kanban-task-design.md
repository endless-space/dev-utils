# Kanban 看板任务管理工具设计

## 概述

为 dev-utils 添加看板任务管理工具。**纯前端方案**，使用 Zustand persist 中间件持久化到 localStorage，无需 SQLite 和 Rust 侧改动。

基于 @dnd-kit 实现多列拖拽排序。数据量预期在百级以内，搜索和筛选在前端 `Array.filter` 完成。

### 设计原则

- **MVP 优先**：先交付核心功能（列 + 卡片 + 拖拽），标签、多看板、到期日等推到 v2
- **零后端成本**：复用现有 Base64 工具模式（纯前端 Zustand store），不引入任何 Tauri command
- **渐进增强**：如果后续有持久化/跨设备需求，再引入 SQLite；当前方案可无缝迁移

## 数据结构

### TypeScript 类型

```typescript
interface KanbanColumn {
  id: string; // crypto.randomUUID()
  name: string;
  sort_order: number;
  cards: KanbanCard[];
}

interface KanbanCard {
  id: string; // crypto.randomUUID()
  title: string;
  priority: "low" | "medium" | "high";
  sort_order: number;
  created_at: string; // ISO 8601
  updated_at: string; // ISO 8601
}

interface KanbanBoard {
  id: string;
  name: string;
  columns: KanbanColumn[];
  updated_at: string;
}
```

### 存储策略

- Zustand store + `persist` 中间件，序列化到 localStorage（key: `dev-utils-kanban`）
- 首次打开自动创建默认看板 + 3 列（To Do / In Progress / Done）
- 数据完全在前端，无需 Rust 侧任何改动
- localStorage 容量约 5MB，足够存储数千张卡片

### 初始化

```typescript
const DEFAULT_COLUMNS: Omit<KanbanColumn, "id">[] = [
  { name: "To Do", sort_order: 0, cards: [] },
  { name: "In Progress", sort_order: 1, cards: [] },
  { name: "Done", sort_order: 2, cards: [] },
];
```

### 导入/导出

- 支持导出为 JSON 文件（下载）
- 支持从 JSON 文件导入（覆盖当前数据前需确认）
- 便于备份和迁移

## 前端架构

```
src/tools/kanban/
├── index.tsx                # 页面入口（默认导出）
├── store.ts                 # Zustand store + persist
├── types.ts                 # TypeScript 类型定义
├── components/
│   ├── BoardHeader.tsx      # 看板标题 + 搜索 + 导入导出
│   ├── KanbanBoard.tsx      # 拖拽区域主体
│   ├── Column.tsx           # 单列（含拖拽上下文）
│   ├── Card.tsx             # 任务卡片
│   ├── CardEditor.tsx       # 卡片内联编辑
│   └── EmptyState.tsx       # 空状态
└── __tests__/
    ├── store.test.ts
    └── types.test.ts
```

## Store 设计

```typescript
interface KanbanStore {
  // State
  board: KanbanBoard;
  searchQuery: string;
  filterPriority: "low" | "medium" | "high" | null;

  // Board
  loadBoard: () => void; // 初始化或加载默认看板
  exportBoard: () => string; // 导出 JSON
  importBoard: (json: string) => void; // 导入 JSON

  // Columns
  addColumn: (name: string) => void;
  deleteColumn: (id: string) => void;
  renameColumn: (id: string, name: string) => void;
  reorderColumns: (columnIds: string[]) => void;

  // Cards
  addCard: (columnId: string, title: string) => void;
  updateCard: (
    cardId: string,
    updates: Partial<Pick<KanbanCard, "title" | "priority">>,
  ) => void;
  deleteCard: (cardId: string) => void;
  moveCard: (cardId: string, toColumnId: string, toIndex: number) => void;

  // Search & Filter
  setSearchQuery: (query: string) => void;
  setFilterPriority: (priority: "low" | "medium" | "high" | null) => void;
}
```

### 拖拽排序策略

使用 @dnd-kit。拖拽时前端直接操作 store 中的 `sort_order` 和 `cards` 数组顺序，persist 中间件自动同步到 localStorage。

`moveCard` 逻辑：

1. 从原列移除卡片
2. 插入目标列目标位置
3. 重新计算受影响卡片的 `sort_order`（等间距分配，避免频繁重排）

### 搜索/筛选

前端过滤，在渲染层计算：

```typescript
const filteredCards = column.cards.filter((card) => {
  const matchesSearch =
    !searchQuery ||
    card.title.toLowerCase().includes(searchQuery.toLowerCase());
  const matchesPriority = !filterPriority || card.priority === filterPriority;
  return matchesSearch && matchesPriority;
});
```

## UI 布局

```
┌─ KanbanTool ────────────────────────────────────────────────────┐
│ BoardHeader                                                  │
│ [🔍 搜索...] [优先级筛选 ▾] [📥导入] [📤导出] [+ 新列]      │
├──────────────────────────────────────────────────────────────┤
│ KanbanBoard (水平滚动)                                      │
│ ┌──────────┬──────────┬──────────┐                          │
│ │  To Do   │ In Prog  │  Done    │                          │
│ │          │          │          │                          │
│ │ [card1]  │ [card4]  │ [card7]  │                          │
│ │ [card2]  │ [card5]  │          │                          │
│ │ [card3]  │ [card6]  │          │                          │
│ │ + 添加   │ + 添加   │ + 添加   │                          │
│ └──────────┴──────────┴──────────┘                          │
└──────────────────────────────────────────────────────────────┘
```

### 卡片设计

卡片显示：

- 标题（单行截断）
- 优先级色条（左侧 3px 色条：high=红, medium=黄, low=绿）
- 创建时间（相对时间，如"2小时前"）

点击卡片展开**内联编辑**（非弹窗）：

- 可编辑标题
- 可选择优先级
- 删除按钮

### 键盘操作

| 快捷键   | 功能                   |
| -------- | ---------------------- |
| `Enter`  | 在当前列添加新卡片     |
| `Delete` | 删除选中卡片（需确认） |
| `Escape` | 取消编辑 / 取消选择    |
| `↑` `↓`  | 在列内上下移动选中卡片 |
| `←` `→`  | 跨列移动选中卡片       |

## 验证方案

```bash
pnpm build && pnpm lint && pnpm test -- --run
   # 构建/lint/测试通过

pnpm tauri dev 手动验证：
   # 默认 3 列（To Do / In Progress / Done）
   # 拖拽排序实时生效（列内 + 跨列）
   # 卡片 CRUD 正常（添加/编辑/删除）
   # 优先级筛选和搜索正常
   # 刷新页面数据不丢失（localStorage persist）
   # 导出 JSON → 清空 → 导入 JSON 数据恢复
   # 主题切换正常
   # 键盘操作正常
```

## v2 考虑（当前不实现）

- **SQLite 持久化**：如果用户需要跨设备同步或数据量增大
- **多看板**：如果用户有多个项目需要独立看板
- **标签系统**：`tags` + `card_tags` 多对多关系
- **卡片详情**：description（富文本）、due_date、assignee
- **归档**：已完成任务的归档区域
- **虚拟滚动**：单列卡片超过 100 张时的性能优化
