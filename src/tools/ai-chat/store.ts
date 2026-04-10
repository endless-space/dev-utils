import { create } from "zustand";
import { persist } from "zustand/middleware";
import { streamChatCompletion } from "./utils";
import {
  DEFAULT_API_CONFIG,
  type Session,
  type ApiConfig,
  type Message,
} from "./types";

interface AiChatStore {
  sessions: Session[];
  activeSessionId: string | null;
  apiConfig: ApiConfig;
  isStreaming: boolean;
  showSettings: boolean;

  createSession: () => string;
  deleteSession: (id: string) => void;
  setActiveSession: (id: string) => void;
  sendMessage: (content: string) => Promise<void>;
  stopStreaming: () => void;
  updateApiConfig: (config: Partial<ApiConfig>) => void;
  setShowSettings: (show: boolean) => void;
}

let abortController: AbortController | null = null;

export const useAiChatStore = create<AiChatStore>()(
  persist(
    (set, get) => ({
      sessions: [],
      activeSessionId: null,
      apiConfig: DEFAULT_API_CONFIG,
      isStreaming: false,
      showSettings: false,

      createSession: () => {
        const id = crypto.randomUUID();
        const now = Date.now();
        const newSession: Session = {
          id,
          title: "New Chat",
          messages: [],
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          sessions: [newSession, ...state.sessions],
          activeSessionId: id,
        }));
        return id;
      },

      deleteSession: (id) => {
        set((state) => {
          const sessions = state.sessions.filter((s) => s.id !== id);
          const activeSessionId =
            state.activeSessionId === id
              ? (sessions[0]?.id ?? null)
              : state.activeSessionId;
          return { sessions, activeSessionId };
        });
      },

      setActiveSession: (id) => {
        set({ activeSessionId: id });
      },

      sendMessage: async (content) => {
        const state = get();
        const { activeSessionId, sessions, apiConfig } = state;

        if (!apiConfig.apiKey || !apiConfig.baseUrl) {
          set({ showSettings: true });
          return;
        }

        if (!activeSessionId) return;

        const session = sessions.find((s) => s.id === activeSessionId);
        if (!session) return;

        const userMsg: Message = {
          id: crypto.randomUUID(),
          role: "user",
          content,
          timestamp: Date.now(),
        };

        const assistantMsgId = crypto.randomUUID();
        const assistantMsg: Message = {
          id: assistantMsgId,
          role: "assistant",
          content: "",
          timestamp: Date.now(),
        };

        const isFirstUserMessage = !session.messages.some(
          (m) => m.role === "user",
        );
        const title = isFirstUserMessage ? content.slice(0, 30) : session.title;

        const updatedMessages = [...session.messages, userMsg, assistantMsg];

        set((state) => ({
          sessions: state.sessions.map((s) =>
            s.id === activeSessionId
              ? {
                  ...s,
                  title,
                  messages: updatedMessages,
                  updatedAt: Date.now(),
                }
              : s,
          ),
          isStreaming: true,
        }));

        const requestMessages: Array<{ role: string; content: string }> = [];
        session.messages
          .filter((m) => m.role === "user" || m.role === "assistant")
          .forEach((m) =>
            requestMessages.push({ role: m.role, content: m.content }),
          );
        requestMessages.push({ role: "user", content });

        abortController = new AbortController();
        const sessionId = activeSessionId;

        try {
          await streamChatCompletion(
            requestMessages,
            apiConfig,
            {
              onChunk: (text) => {
                set((state) => ({
                  sessions: state.sessions.map((s) =>
                    s.id === sessionId
                      ? {
                          ...s,
                          messages: s.messages.map((m) =>
                            m.id === assistantMsgId
                              ? { ...m, content: m.content + text }
                              : m,
                          ),
                        }
                      : s,
                  ),
                }));
              },
              onDone: () => {
                set({ isStreaming: false });
              },
              onError: (error) => {
                let errorMsg = error.message;
                if (
                  error.message.includes("Failed to fetch") ||
                  error.message.includes("NetworkError")
                ) {
                  errorMsg =
                    "Network error. Please check if the API allows cross-origin access (CORS).";
                }
                set((state) => ({
                  isStreaming: false,
                  sessions: state.sessions.map((s) =>
                    s.id === sessionId
                      ? {
                          ...s,
                          messages: s.messages.map((m) =>
                            m.id === assistantMsgId
                              ? {
                                  ...m,
                                  content: m.content
                                    ? `${m.content}\n\n⚠ Error: ${errorMsg}`
                                    : `⚠ Error: ${errorMsg}`,
                                }
                              : m,
                          ),
                        }
                      : s,
                  ),
                }));
              },
            },
            abortController.signal,
          );
        } catch {
          set({ isStreaming: false });
        }
      },

      stopStreaming: () => {
        abortController?.abort();
        set({ isStreaming: false });
      },

      updateApiConfig: (config) => {
        set((state) => ({
          apiConfig: { ...state.apiConfig, ...config },
        }));
      },

      setShowSettings: (show) => {
        set({ showSettings: show });
      },
    }),
    {
      name: "dev-utils-ai-chat",
      partialize: (state) => ({
        sessions: state.sessions,
        activeSessionId: state.activeSessionId,
        apiConfig: state.apiConfig,
      }),
    },
  ),
);
