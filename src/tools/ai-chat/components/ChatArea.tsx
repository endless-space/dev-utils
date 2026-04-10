import { useState, useEffect, useRef } from "react";
import { MessageSquare, Settings, Send, Square, Cpu } from "lucide-react";
import { useAiChatStore } from "../store";
import { MessageBubble } from "./MessageBubble";
import { ApiSettings } from "./ApiSettings";

export function ChatArea() {
  const {
    sessions,
    activeSessionId,
    isStreaming,
    sendMessage,
    stopStreaming,
    showSettings,
    setShowSettings,
    apiConfig,
    createSession,
  } = useAiChatStore();

  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const session = sessions.find((s) => s.id === activeSessionId);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [session?.messages]);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = Math.min(textarea.scrollHeight, 150) + "px";
    }
  }, [input]);

  const handleSend = async () => {
    if (!input.trim() || isStreaming) return;
    const content = input.trim();
    setInput("");
    await sendMessage(content);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Empty state - no active session
  if (!session) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center">
        <MessageSquare className="h-12 w-12 text-text-tertiary" />
        <p className="mt-4 text-sm text-text-secondary">
          Start a new conversation
        </p>
        <button
          onClick={() => createSession()}
          className="mt-3 rounded-sm bg-accent px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-accent/90"
        >
          New Chat
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-5">
        {session.messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center">
            <MessageSquare className="h-10 w-10 text-text-tertiary" />
            <p className="mt-3 text-sm text-text-secondary">
              Send a message to start the conversation
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {session.messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isStreaming={
                  isStreaming &&
                  msg === session.messages[session.messages.length - 1]
                }
              />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="flex items-end gap-2 border-t border-border px-4 py-3">
        <button
          onClick={() => setShowSettings(true)}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-border-alt bg-input-bg text-text-secondary transition-colors hover:bg-white/10 hover:text-foreground"
        >
          <Settings className="h-3.5 w-3.5" />
        </button>

        <div className="flex shrink-0 items-center gap-1 rounded-sm border border-border-alt bg-input-bg px-2 py-1">
          <Cpu className="h-2.5 w-2.5 text-text-tertiary" />
          <span className="font-mono text-[10px] text-text-tertiary">
            {apiConfig.model}
          </span>
        </div>

        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          disabled={isStreaming}
          rows={1}
          className="flex-1 resize-none rounded-md border border-border bg-input-bg px-3 py-2 text-[13px] text-foreground placeholder:text-text-tertiary focus:border-accent focus:outline-none disabled:opacity-50"
        />

        {isStreaming ? (
          <button
            onClick={stopStreaming}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-accent text-white transition-colors hover:bg-accent/90"
          >
            <Square className="h-3.5 w-3.5" />
          </button>
        ) : (
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-accent text-white transition-colors hover:bg-accent/90 disabled:opacity-50 disabled:hover:bg-accent"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Settings Modal */}
      {showSettings && <ApiSettings />}
    </div>
  );
}
