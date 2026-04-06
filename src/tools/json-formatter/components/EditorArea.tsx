import Editor from "@monaco-editor/react";
import { useCallback } from "react";
import { useJsonFormatterStore } from "../store";
import { useAppStore } from "@/stores/app-store";
import { EDITOR_OPTIONS } from "../monaco-setup";
import { Copy, X } from "lucide-react";

export function EditorArea() {
  const { input, output, error, setInput, copyOutput, clearInput } =
    useJsonFormatterStore();
  const theme = useAppStore((s) => s.theme);

  const handleInputChange = useCallback(
    (value: string | undefined) => {
      setInput(value ?? "");
    },
    [setInput],
  );

  const monacoTheme = theme === "dark" ? "vs-dark" : "light";

  return (
    <div className="flex min-h-0 flex-1 gap-2">
      {/* Input panel */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-md border border-border-alt bg-surface">
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <span className="text-xs font-medium text-text-secondary">Input</span>
          {input && (
            <button
              onClick={clearInput}
              className="text-text-secondary hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <div className="relative min-h-0 flex-1">
          <Editor
            theme={monacoTheme}
            language="json"
            value={input}
            onChange={handleInputChange}
            options={{
              ...EDITOR_OPTIONS,
              placeholder: "Paste your JSON here...",
            }}
          />
        </div>
      </div>

      {/* Output panel */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-md border border-border-alt bg-surface">
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <span className="text-xs font-medium text-text-secondary">
            Output
          </span>
          {output && !error && (
            <button
              onClick={copyOutput}
              className="flex items-center gap-1 text-text-secondary hover:text-foreground"
            >
              <Copy className="h-3.5 w-3.5" />
              <span className="text-xs">Copy</span>
            </button>
          )}
        </div>
        {error && (
          <div className="border-b border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs text-red-400">
            {error}
          </div>
        )}
        <div className="min-h-0 flex-1">
          <Editor
            theme={monacoTheme}
            language="json"
            value={error ? "" : output}
            options={{
              ...EDITOR_OPTIONS,
              readOnly: true,
              domReadOnly: true,
            }}
          />
        </div>
      </div>
    </div>
  );
}
