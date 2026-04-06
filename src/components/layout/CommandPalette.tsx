import { useState, useEffect, useCallback, useLayoutEffect } from "react";
import { useNavigate } from "react-router";
import { useAppStore } from "@/stores/app-store";
import { tools } from "@/tools/registry";
import { cn } from "@/lib/utils";

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen } = useAppStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  if (!commandPaletteOpen) return null;

  return (
    <CommandPaletteDropdown onClose={() => setCommandPaletteOpen(false)} />
  );
}

function CommandPaletteDropdown({ onClose }: { onClose: () => void }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();
  const { setActiveToolId, commandPaletteQuery } = useAppStore();
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});

  const filteredTools = tools.filter(
    (tool) =>
      tool.name.toLowerCase().includes(commandPaletteQuery.toLowerCase()) ||
      tool.description
        .toLowerCase()
        .includes(commandPaletteQuery.toLowerCase()),
  );

  useLayoutEffect(() => {
    const searchInput = document.querySelector(
      'input[placeholder*="command"]',
    ) as HTMLElement | null;
    if (searchInput) {
      const rect = searchInput.getBoundingClientRect();
      const dropdownWidth = 400;
      const centerX = rect.left + rect.width / 2;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- useLayoutEffect + setState is correct for DOM measurement
      setDropdownStyle({
        position: "absolute",
        width: dropdownWidth,
        top: 48,
        left: centerX - dropdownWidth / 2,
      });
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset selection when query changes
    setSelectedIndex(0);
  }, [commandPaletteQuery]);

  const selectTool = useCallback(
    (index: number) => {
      const tool = filteredTools[index];
      if (tool) {
        setActiveToolId(tool.id);
        navigate(tool.path);
        onClose();
      }
    },
    [filteredTools, navigate, setActiveToolId, onClose],
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex((i) => (i > 0 ? i - 1 : filteredTools.length - 1));
          break;
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex((i) => (i < filteredTools.length - 1 ? i + 1 : 0));
          break;
        case "Enter":
          selectTool(selectedIndex);
          break;
        case "Escape":
          onClose();
          break;
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [filteredTools.length, selectedIndex, selectTool, onClose]);

  return (
    <div className="fixed inset-0 z-50" onClick={onClose}>
      <div
        className="overflow-hidden rounded-lg border border-border bg-surface shadow-2xl"
        style={dropdownStyle}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Tool list */}
        <div className="max-h-[320px] overflow-y-auto p-1">
          {filteredTools.map((tool, index) => {
            const Icon = tool.icon;
            return (
              <div
                key={tool.id}
                onClick={() => selectTool(index)}
                className={cn(
                  "flex h-[38px] cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-sm",
                  index === selectedIndex
                    ? "bg-accent/20 text-foreground"
                    : "text-text-secondary hover:bg-white/5",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">{tool.name}</span>
                <span className="text-xs text-text-tertiary">
                  {tool.description}
                </span>
                {index === selectedIndex && (
                  <kbd className="rounded bg-border px-1.5 py-0.5 text-[11px]">
                    ↵
                  </kbd>
                )}
              </div>
            );
          })}
        </div>
        {/* Footer */}
        <div className="flex items-center gap-3 border-t border-border px-3 py-2 text-[11px] text-text-secondary">
          <span>↑↓ Navigate</span>
          <span>↵ Open</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  );
}
