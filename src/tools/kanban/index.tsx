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
