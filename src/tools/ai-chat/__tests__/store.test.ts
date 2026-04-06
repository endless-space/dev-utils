import { describe, it, expect, beforeEach, vi } from "vitest";
import { useAiChatStore } from "../store";

describe("ai-chat store", () => {
  beforeEach(() => {
    localStorage.clear();
    useAiChatStore.setState({
      sessions: [],
      activeSessionId: null,
      apiConfig: {
        baseUrl: "https://api.openai.com/v1",
        apiKey: "",
        model: "gpt-4o-mini",
        temperature: 0.7,
        maxTokens: 2048,
        systemPrompt: "",
      },
      isStreaming: false,
      showSettings: false,
    });
    vi.stubGlobal("fetch", vi.fn());
  });

  describe("createSession", () => {
    it("creates a new session with default title", () => {
      const id = useAiChatStore.getState().createSession();
      const session = useAiChatStore
        .getState()
        .sessions.find((s) => s.id === id);

      expect(session).toBeDefined();
      expect(session?.title).toBe("New Chat");
      expect(session?.messages).toEqual([]);
    });

    it("sets new session as active", () => {
      const id = useAiChatStore.getState().createSession();
      expect(useAiChatStore.getState().activeSessionId).toBe(id);
    });
  });

  describe("deleteSession", () => {
    it("removes session from list", () => {
      const id = useAiChatStore.getState().createSession();
      useAiChatStore.getState().deleteSession(id);
      expect(useAiChatStore.getState().sessions).toHaveLength(0);
    });

    it("clears activeSessionId if deleting active session", () => {
      const id = useAiChatStore.getState().createSession();
      useAiChatStore.getState().deleteSession(id);
      expect(useAiChatStore.getState().activeSessionId).toBeNull();
    });
  });

  describe("setActiveSession", () => {
    it("sets active session id", () => {
      const id1 = useAiChatStore.getState().createSession();
      useAiChatStore.getState().createSession(); // second session overrides active
      useAiChatStore.getState().setActiveSession(id1);
      expect(useAiChatStore.getState().activeSessionId).toBe(id1);
    });
  });

  describe("updateApiConfig", () => {
    it("updates config partially", () => {
      useAiChatStore.getState().updateApiConfig({ apiKey: "test-key" });
      expect(useAiChatStore.getState().apiConfig.apiKey).toBe("test-key");
      expect(useAiChatStore.getState().apiConfig.model).toBe("gpt-4o-mini");
    });
  });

  describe("setShowSettings", () => {
    it("toggles settings modal visibility", () => {
      useAiChatStore.getState().setShowSettings(true);
      expect(useAiChatStore.getState().showSettings).toBe(true);
    });
  });

  describe("sendMessage", () => {
    it("shows settings if API key not configured", async () => {
      useAiChatStore.getState().createSession();
      await useAiChatStore.getState().sendMessage("Hello");
      expect(useAiChatStore.getState().showSettings).toBe(true);
    });

    it("appends user and assistant messages (mock fetch)", async () => {
      const mockStream = new ReadableStream({
        start(controller) {
          const encoder = new TextEncoder();
          controller.enqueue(
            encoder.encode(
              'data: {"choices":[{"delta":{"content":"Hi"}}]}\n\n',
            ),
          );
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        },
      });

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        body: mockStream,
      } as Response);

      useAiChatStore.getState().updateApiConfig({ apiKey: "test-key" });
      const sessionId = useAiChatStore.getState().createSession();

      await useAiChatStore.getState().sendMessage("Hello");

      const session = useAiChatStore
        .getState()
        .sessions.find((s) => s.id === sessionId);
      expect(session?.messages).toHaveLength(2);
      expect(session?.messages[0].role).toBe("user");
      expect(session?.messages[0].content).toBe("Hello");
      expect(session?.messages[1].role).toBe("assistant");
      expect(session?.messages[1].content).toBe("Hi");
    });

    it("updates session title on first user message", async () => {
      const mockStream = new ReadableStream({
        start(controller) {
          const encoder = new TextEncoder();
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        },
      });

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        body: mockStream,
      } as Response);

      useAiChatStore.getState().updateApiConfig({ apiKey: "test-key" });
      const sessionId = useAiChatStore.getState().createSession();

      await useAiChatStore
        .getState()
        .sendMessage(
          "This is a very long first message that should be truncated",
        );

      const session = useAiChatStore
        .getState()
        .sessions.find((s) => s.id === sessionId);
      expect(session?.title).toBe("This is a very long first mess");
    });
  });

  describe("stopStreaming", () => {
    it("sets isStreaming to false", () => {
      useAiChatStore.setState({ isStreaming: true });
      useAiChatStore.getState().stopStreaming();
      expect(useAiChatStore.getState().isStreaming).toBe(false);
    });
  });
});
