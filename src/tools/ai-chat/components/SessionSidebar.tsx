import { Plus, Trash2 } from "lucide-react";
import { useAiChatStore } from "../store";
import { getRelativeTime } from "../utils";

export function SessionSidebar() {
  const {
    sessions,
    activeSessionId,
    createSession,
    deleteSession,
    setActiveSession,
  } = useAiChatStore();

  const handleNewSession = () => {
    createSession();
  };

  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteSession(id);
  };

  return (
    <div className="flex h-full w-[220px] shrink-0 flex-col border-r border-border-alt bg-surface">
      <div className="flex items-center justify-between px-3 py-3">
        <span className="text-[13px] font-semibold text-foreground">
          Sessions
        </span>
        <button
          onClick={handleNewSession}
          className="flex items-center gap-1 rounded-sm bg-accent px-2.5 py-1 text-[11px] font-medium text-white transition-colors hover:bg-accent/90"
        >
          <Plus className="h-3 w-3" />
          New
        </button>
      </div>
      <div className="h-px bg-border-alt" />
      <div className="flex-1 overflow-y-auto p-2">
        {sessions.length === 0 ? (
          <p className="px-2 py-4 text-center text-xs text-text-tertiary">
            No conversations yet
          </p>
        ) : (
          <div className="space-y-0.5">
            {sessions.map((session) => (
              <button
                key={session.id}
                onClick={() => setActiveSession(session.id)}
                className="group flex w-full items-center gap-1 rounded-sm px-3 py-2 text-left transition-colors hover:bg-white/5"
              >
                <div
                  className={`flex-1 min-w-0 ${
                    session.id === activeSessionId
                      ? "border-l-2 border-accent bg-accent/10"
                      : ""
                  } -mx-3 -my-2 px-3 py-2`}
                >
                  <p
                    className={`truncate text-xs ${
                      session.id === activeSessionId
                        ? "font-medium text-foreground"
                        : "text-text-secondary"
                    }`}
                  >
                    {session.title}
                  </p>
                  <p className="mt-0.5 text-[10px] text-text-tertiary">
                    {getRelativeTime(session.updatedAt)}
                  </p>
                </div>
                <button
                  onClick={(e) => handleDeleteSession(session.id, e)}
                  className="shrink-0 rounded-sm p-1 text-text-tertiary opacity-0 transition-opacity hover:bg-white/10 hover:text-foreground group-hover:opacity-100"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
