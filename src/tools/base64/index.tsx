import { useBase64Store } from "./store";
import { Lock, Unlock, Sparkles, X, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

function Toolbar() {
  const {
    mode,
    setMode,
    autoDetect,
    toggleAutoDetect,
    clearInput,
    copyOutput,
    output,
  } = useBase64Store();

  return (
    <div className="flex shrink-0 items-center gap-2 rounded-md border border-border-alt bg-surface px-3 py-2">
      {/* Mode switch */}
      <div className="flex rounded border border-border-alt bg-input-bg">
        <button
          onClick={() => setMode("encode")}
          className={cn(
            "flex h-7 items-center gap-1.5 rounded-sm px-3 text-xs font-medium",
            mode === "encode"
              ? "bg-accent text-background"
              : "text-text-secondary hover:bg-white/5",
          )}
        >
          <Lock className="h-3 w-3" />
          Encode
        </button>
        <button
          onClick={() => setMode("decode")}
          className={cn(
            "flex h-7 items-center gap-1.5 rounded-sm px-3 text-xs font-medium",
            mode === "decode"
              ? "bg-accent text-background"
              : "text-text-secondary hover:bg-white/5",
          )}
        >
          <Unlock className="h-3 w-3" />
          Decode
        </button>
      </div>

      {/* Separator */}
      <div className="h-6 w-px bg-border-alt" />

      {/* Auto-detect toggle */}
      <button
        onClick={toggleAutoDetect}
        className={cn(
          "flex items-center gap-1 rounded-sm border px-2 py-1 text-xs font-medium",
          autoDetect
            ? "border-accent/30 bg-accent/10 text-accent"
            : "border-border-alt text-text-tertiary hover:text-text-secondary",
        )}
      >
        <Sparkles className="h-2.5 w-2.5" />
        Auto
      </button>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Clear */}
      <button
        onClick={clearInput}
        className="flex h-7 items-center gap-1 rounded px-2 text-xs text-text-secondary hover:bg-white/5"
      >
        <X className="h-2.5 w-2.5" />
        Clear
      </button>

      {/* Copy */}
      <button
        onClick={copyOutput}
        disabled={!output}
        className={cn(
          "flex h-7 items-center gap-1 rounded px-2 text-xs",
          output
            ? "text-text-secondary hover:bg-white/5"
            : "text-text-tertiary cursor-not-allowed",
        )}
      >
        <Copy className="h-2.5 w-2.5" />
        Copy
      </button>
    </div>
  );
}

function EditorArea() {
  const { input, output, error, mode, setInput } = useBase64Store();

  return (
    <div className="flex min-h-0 flex-1 gap-2">
      {/* Input panel */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-md border border-border-alt bg-surface">
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <span className="text-xs font-semibold text-foreground">Input</span>
        </div>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            mode === "encode"
              ? "Enter text to encode..."
              : "Enter Base64 to decode..."
          }
          className="flex-1 resize-none bg-transparent p-3 font-mono text-xs leading-relaxed text-foreground outline-none placeholder:text-text-tertiary"
          spellCheck={false}
        />
      </div>

      {/* Output panel */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-md border border-border-alt bg-surface">
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <span className="text-xs font-semibold text-accent2">Output</span>
        </div>
        {error && (
          <div className="border-b border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs text-red-400">
            {error}
          </div>
        )}
        <pre className="flex-1 overflow-auto p-3 font-mono text-xs leading-relaxed text-accent2">
          {error ? "" : output}
        </pre>
      </div>
    </div>
  );
}

export default function Base64Tool() {
  return (
    <div className="flex h-full flex-col gap-3 p-2">
      <Toolbar />
      <EditorArea />
    </div>
  );
}
