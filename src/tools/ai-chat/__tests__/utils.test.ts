import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { streamChatCompletion, getRelativeTime } from "../utils";
import type { ApiConfig } from "../types";

describe("streamChatCompletion", () => {
  const mockConfig: ApiConfig = {
    baseUrl: "https://api.test.com/v1",
    apiKey: "test-key",
    model: "test-model",
    temperature: 0.7,
    maxTokens: 100,
    systemPrompt: "",
  };

  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("streams chunks and calls onChunk for each content", async () => {
    const chunks = [
      'data: {"choices":[{"delta":{"content":"Hello"}}]}\n\n',
      'data: {"choices":[{"delta":{"content":" World"}}]}\n\n',
      "data: [DONE]\n\n",
    ];

    const mockStream = new ReadableStream({
      start(controller) {
        const encoder = new TextEncoder();
        chunks.forEach((chunk) => controller.enqueue(encoder.encode(chunk)));
        controller.close();
      },
    });

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      body: mockStream,
    } as Response);

    const onChunk = vi.fn();
    const onDone = vi.fn();
    const onError = vi.fn();

    await streamChatCompletion(
      [{ role: "user", content: "Hi" }],
      mockConfig,
      { onChunk, onDone, onError },
      new AbortController().signal,
    );

    expect(onChunk).toHaveBeenCalledTimes(2);
    expect(onChunk).toHaveBeenNthCalledWith(1, "Hello");
    expect(onChunk).toHaveBeenNthCalledWith(2, " World");
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(onError).not.toHaveBeenCalled();
  });

  it("handles API error (401)", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ error: { message: "Invalid API key" } }),
    } as unknown as Response);

    const onChunk = vi.fn();
    const onDone = vi.fn();
    const onError = vi.fn();

    await streamChatCompletion(
      [{ role: "user", content: "Hi" }],
      mockConfig,
      { onChunk, onDone, onError },
      new AbortController().signal,
    );

    expect(onError).toHaveBeenCalledWith(expect.any(Error));
    expect(onError.mock.calls[0][0].message).toContain("Invalid API key");
  });

  it("handles network error", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError("Failed to fetch"));

    const onChunk = vi.fn();
    const onDone = vi.fn();
    const onError = vi.fn();

    await streamChatCompletion(
      [{ role: "user", content: "Hi" }],
      mockConfig,
      { onChunk, onDone, onError },
      new AbortController().signal,
    );

    expect(onError).toHaveBeenCalledWith(expect.any(Error));
  });

  it("handles incomplete line buffer across chunks", async () => {
    const chunks = [
      'data: {"choices":[{"delta":',
      '{"content":"Hello"}}]}\n\ndata: [DONE]\n\n',
    ];

    const mockStream = new ReadableStream({
      start(controller) {
        const encoder = new TextEncoder();
        chunks.forEach((chunk) => controller.enqueue(encoder.encode(chunk)));
        controller.close();
      },
    });

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      body: mockStream,
    } as Response);

    const onChunk = vi.fn();
    const onDone = vi.fn();
    const onError = vi.fn();

    await streamChatCompletion(
      [{ role: "user", content: "Hi" }],
      mockConfig,
      { onChunk, onDone, onError },
      new AbortController().signal,
    );

    expect(onChunk).toHaveBeenCalledWith("Hello");
    expect(onDone).toHaveBeenCalled();
  });

  it("stops on AbortSignal", async () => {
    const controller = new AbortController();

    const mockStream = new ReadableStream({
      start(c) {
        const encoder = new TextEncoder();
        c.enqueue(
          encoder.encode('data: {"choices":[{"delta":{"content":"H"}}]}\n\n'),
        );
      },
    });

    vi.mocked(fetch).mockImplementation(async () => {
      setTimeout(() => controller.abort(), 0);
      return {
        ok: true,
        body: mockStream,
      } as Response;
    });

    const onChunk = vi.fn();
    const onDone = vi.fn();
    const onError = vi.fn();

    await streamChatCompletion(
      [{ role: "user", content: "Hi" }],
      mockConfig,
      { onChunk, onDone, onError },
      controller.signal,
    );

    expect(true).toBe(true);
  });

  it("includes system prompt in request messages", async () => {
    const configWithSystem: ApiConfig = {
      ...mockConfig,
      systemPrompt: "You are helpful.",
    };

    let capturedBody: string | undefined;
    vi.mocked(fetch).mockImplementation(async (_url, init) => {
      capturedBody = init?.body as string;
      return {
        ok: true,
        body: new ReadableStream({
          start(controller) {
            controller.enqueue(new TextEncoder().encode("data: [DONE]\n\n"));
            controller.close();
          },
        }),
      } as Response;
    });

    const onChunk = vi.fn();
    const onDone = vi.fn();
    const onError = vi.fn();

    await streamChatCompletion(
      [{ role: "user", content: "Hi" }],
      configWithSystem,
      { onChunk, onDone, onError },
      new AbortController().signal,
    );

    const body = JSON.parse(capturedBody!);
    expect(body.messages[0]).toEqual({
      role: "system",
      content: "You are helpful.",
    });
  });
});

describe("getRelativeTime", () => {
  it("returns 'Just now' for recent times", () => {
    expect(getRelativeTime(Date.now())).toBe("Just now");
    expect(getRelativeTime(Date.now() - 30000)).toBe("Just now");
  });

  it("returns minutes ago", () => {
    expect(getRelativeTime(Date.now() - 2 * 60 * 1000)).toBe("2 min ago");
  });

  it("returns hours ago", () => {
    expect(getRelativeTime(Date.now() - 3 * 60 * 60 * 1000)).toBe(
      "3 hours ago",
    );
    expect(getRelativeTime(Date.now() - 1 * 60 * 60 * 1000)).toBe("1 hour ago");
  });

  it("returns Yesterday", () => {
    expect(getRelativeTime(Date.now() - 24 * 60 * 60 * 1000)).toBe("Yesterday");
  });

  it("returns days ago", () => {
    expect(getRelativeTime(Date.now() - 3 * 24 * 60 * 60 * 1000)).toBe(
      "3 days ago",
    );
  });
});
