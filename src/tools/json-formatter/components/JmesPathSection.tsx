import { useJsonFormatterStore } from "../store";
import { Search, Copy } from "lucide-react";

export function JmesPathSection() {
  const { jmesQuery, setJmesQuery, executeJmesQuery, jmesResult, jmesError } =
    useJsonFormatterStore();

  const handleCopyResult = () => {
    if (jmesResult) {
      navigator.clipboard.writeText(jmesResult);
    }
  };

  return (
    <div className="flex shrink-0 flex-col gap-2">
      {/* Query row */}
      <div className="flex items-center gap-2">
        <Search className="h-3.5 w-3.5 shrink-0 text-pink-500" />
        <span className="text-xs font-semibold">JMESPath</span>
        <input
          value={jmesQuery}
          onChange={(e) => setJmesQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && executeJmesQuery()}
          placeholder="e.g. people[0].name"
          className="h-8 flex-1 rounded border border-border-alt bg-surface px-3 font-mono text-xs text-foreground outline-none placeholder:text-text-tertiary"
        />
      </div>

      {/* Result panel */}
      {(jmesResult !== null || jmesError) && (
        <div className="rounded-md border border-border-alt bg-surface">
          <div className="flex items-center justify-between border-b border-border px-3 py-2">
            <span className="text-xs font-medium text-text-secondary">
              Result
            </span>
            {jmesResult && (
              <button
                onClick={handleCopyResult}
                className="flex items-center gap-1 text-text-secondary hover:text-foreground"
              >
                <Copy className="h-3.5 w-3.5" />
                <span className="text-xs">Copy</span>
              </button>
            )}
          </div>
          {jmesError ? (
            <pre className="p-3 font-mono text-xs leading-relaxed text-red-400">
              {jmesError}
            </pre>
          ) : (
            <pre className="p-3 font-mono text-xs leading-relaxed text-accent2">
              {jmesResult}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
