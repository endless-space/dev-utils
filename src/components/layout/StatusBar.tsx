import { useAppStore } from "@/stores/app-store";
import { getToolById } from "@/tools/registry";

export function StatusBar() {
  const { activeToolId } = useAppStore();
  const activeTool = getToolById(activeToolId);

  return (
    <footer className="flex h-9 shrink-0 items-center border-t border-border bg-input-bg px-3">
      <div className="flex items-center gap-2">
        <div className="h-1.5 w-1.5 rounded-full bg-accent2" />
        <span className="font-mono text-[11px] text-text-secondary">
          {activeTool?.name ?? "DevUtils"}
        </span>
      </div>
      <span className="ml-auto font-mono text-[11px] text-text-secondary">
        v0.1.0
      </span>
    </footer>
  );
}
