import { useAppStore } from "@/stores/app-store";
import { tools } from "@/tools/registry";
import { Link, useLocation } from "react-router";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, setActiveToolId } = useAppStore();
  const location = useLocation();

  return (
    <aside
      className={cn(
        "flex shrink-0 flex-col border-r border-border bg-surface transition-all duration-200",
        sidebarCollapsed ? "w-[52px]" : "w-[220px]",
      )}
    >
      {/* Tool list */}
      <nav className="flex-1 overflow-y-auto py-2">
        {tools.map((tool) => {
          const Icon = tool.icon;
          const isActive = location.pathname === tool.path;
          return (
            <Link
              key={tool.id}
              to={tool.path}
              onClick={() => setActiveToolId(tool.id)}
              className={cn(
                "flex h-9 items-center gap-2.5 px-4 text-[13px] font-medium transition-colors",
                isActive
                  ? "border-l-2 border-accent bg-accent/10 text-foreground"
                  : "text-text-secondary hover:bg-white/5 hover:text-foreground",
              )}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              {!sidebarCollapsed && <span>{tool.name}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Collapse button */}
      <div className="flex h-9 shrink-0 items-center border-t border-border px-3">
        <button
          onClick={toggleSidebar}
          className="flex h-full w-full items-center gap-2 text-xs text-text-secondary hover:bg-white/5"
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="h-[18px] w-[18px] shrink-0" />
          ) : (
            <>
              <PanelLeftClose className="h-[18px] w-[18px] shrink-0" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
