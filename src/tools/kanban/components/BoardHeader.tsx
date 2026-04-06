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
