import { useJsonFormatterStore } from "../store";
import { Sparkles, Minimize2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Toolbar() {
  const {
    beautify,
    compress,
    indent,
    setIndent,
    unescape,
    toggleUnescape,
    clearInput,
  } = useJsonFormatterStore();

  return (
    <div className="flex shrink-0 items-center gap-2 rounded-md border border-border-alt bg-surface px-3 py-2">
      {/* Beautify */}
      <button
        onClick={beautify}
        className="flex h-7 items-center gap-1.5 rounded bg-accent px-3 text-xs font-medium text-background hover:bg-accent/90"
      >
        <Sparkles className="h-3 w-3" />
        Beautify
      </button>

      {/* Compress */}
      <button
        onClick={compress}
        className="flex h-7 items-center gap-1.5 rounded px-3 text-xs font-medium text-text-secondary hover:bg-white/5"
      >
        <Minimize2 className="h-3 w-3" />
        Compress
      </button>

      {/* Separator */}
      <div className="h-6 w-px bg-border-alt" />

      {/* Unescape toggle */}
      <label className="flex cursor-pointer items-center gap-2 text-xs text-text-secondary">
        <span>Unescape</span>
        <button
          onClick={toggleUnescape}
          className={cn(
            "relative h-5 w-9 rounded-full transition-colors",
            unescape ? "bg-accent" : "bg-border-alt",
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform",
              unescape ? "left-[18px]" : "left-0.5",
            )}
          />
        </button>
      </label>

      {/* Separator */}
      <div className="h-6 w-px bg-border-alt" />

      {/* Indent selector */}
      <div className="flex items-center gap-1 text-xs">
        {([2, 4, "tab"] as const).map((value) => (
          <button
            key={value}
            onClick={() => setIndent(value)}
            className={cn(
              "rounded px-2 py-1 text-xs",
              indent === value
                ? "bg-accent text-background"
                : "text-text-secondary hover:bg-white/5",
            )}
          >
            {value === "tab" ? "Tab" : value}
          </button>
        ))}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Clear */}
      <button
        onClick={clearInput}
        className="flex h-7 items-center gap-1 rounded px-2 text-xs text-text-secondary hover:bg-white/5"
      >
        <X className="h-3 w-3" />
        Clear
      </button>
    </div>
  );
}
