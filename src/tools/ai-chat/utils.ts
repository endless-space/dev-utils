import type { ApiConfig, StreamCallbacks } from "./types";

export async function streamChatCompletion(
  messages: Array<{ role: string; content: string }>,
  config: ApiConfig,
  callbacks: StreamCallbacks,
  signal: AbortSignal,
): Promise<void> {
  const { onChunk, onDone, onError } = callbacks;

  const requestMessages = config.systemPrompt
    ? [{ role: "system", content: config.systemPrompt }, ...messages]
    : messages;

  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: config.model,
        temperature: config.temperature,
        max_tokens: config.maxTokens,
        stream: true,
        messages: requestMessages,
      }),
      signal,
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      const errorMsg = body.error?.message || `API error: ${response.status}`;
      onError(new Error(errorMsg));
      return;
    }

    if (!response.body) {
      onError(new Error("Response body is empty"));
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    const abortPromise = new Promise<never>((_resolve, reject) => {
      if (signal.aborted) {
        reject(new DOMException("Aborted", "AbortError"));
        return;
      }
      signal.addEventListener(
        "abort",
        () => {
          reader.cancel().catch(() => {});
          reject(new DOMException("Aborted", "AbortError"));
        },
        { once: true },
      );
    });

    try {
      while (true) {
        const { done, value } = await Promise.race([
          reader.read(),
          abortPromise,
        ]);
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || trimmed === "data: [DONE]") continue;
          if (!trimmed.startsWith("data: ")) continue;

          try {
            const json = JSON.parse(trimmed.slice(6));
            const content = json.choices?.[0]?.delta?.content;
            if (content) onChunk(content);
          } catch {
            // Skip malformed JSON
          }
        }
      }

      onDone();
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        return;
      }
      throw err;
    }
  } catch (err) {
    if ((err as Error).name === "AbortError") {
      return;
    }
    onError(err as Error);
  }
}

export function getRelativeTime(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;

  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";

  return `${days} days ago`;
}
