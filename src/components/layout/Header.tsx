import { useRef, useEffect } from "react";
import { useLocation } from "react-router";
import { useAppStore } from "@/stores/app-store";
import { Moon, Sun, Search } from "lucide-react";
import { getToolByPath } from "@/tools/registry";

export function Header() {
  const {
    theme,
    toggleTheme,
    commandPaletteOpen,
    commandPaletteQuery,
    setCommandPaletteQuery,
    toggleCommandPalette,
    setCommandPaletteOpen,
  } = useAppStore();
  const location = useLocation();
  const activeTool = getToolByPath(location.pathname);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (commandPaletteOpen) {
      inputRef.current?.focus();
    }
  }, [commandPaletteOpen]);

  return (
    <header
      className="relative flex h-12 shrink-0 items-center border-b border-border bg-surface px-4"
      data-tauri-drag-region
    >
      {/* Left: Logo + App name + active tool */}
      <div className="flex items-center gap-2.5" data-tauri-drag-region>
        <div
          className="h-7 w-7 shrink-0 rounded bg-gradient-to-br from-purple-500 to-cyan-500"
          data-tauri-drag-region
        />
        <span className="text-sm font-semibold" data-tauri-drag-region>
          DevUtils
        </span>
        {activeTool && (
          <span
            className="text-[13px] text-text-secondary"
            data-tauri-drag-region
          >
            / {activeTool.name}
          </span>
        )}
      </div>

      {/* Center: Search - absolute centered */}
      <div className="absolute left-1/2 -translate-x-1/2">
        {commandPaletteOpen ? (
          <input
            ref={inputRef}
            value={commandPaletteQuery}
            onChange={(e) => setCommandPaletteQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setCommandPaletteOpen(false);
              }
            }}
            placeholder="Type a command or search..."
            className="h-[34px] w-[320px] rounded border border-[#A855F7] bg-input-bg px-3 text-sm text-foreground outline-none placeholder:text-text-tertiary"
          />
        ) : (
          <button
            onClick={toggleCommandPalette}
            className="flex h-[34px] w-[320px] items-center gap-2 rounded border border-border bg-input-bg px-3 text-sm text-text-secondary hover:border-border-alt"
          >
            <Search className="h-4 w-4" />
            <span>Search...</span>
            <kbd className="ml-auto rounded bg-border px-1.5 py-0.5 text-[11px]">
              ⌘K
            </kbd>
          </button>
        )}
      </div>

      {/* Right: Theme toggle */}
      <div className="ml-auto">
        <button
          onClick={toggleTheme}
          className="flex h-[34px] w-[34px] items-center justify-center rounded border border-border bg-input-bg hover:bg-border"
        >
          {theme === "dark" ? (
            <Moon className="h-4 w-4" />
          ) : (
            <Sun className="h-4 w-4" />
          )}
        </button>
      </div>
    </header>
  );
}
