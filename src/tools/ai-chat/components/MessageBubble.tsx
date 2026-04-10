import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bot } from "lucide-react";
import type { Message } from "../types";
import { CodeBlock } from "./CodeBlock";

interface MessageBubbleProps {
  message: Message;
  isStreaming?: boolean;
}

export function MessageBubble({ message, isStreaming }: MessageBubbleProps) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-lg bg-accent px-3.5 py-2.5">
          <p className="whitespace-pre-wrap text-[13px] text-white">
            {message.content}
          </p>
        </div>
      </div>
    );
  }

  const isError = message.content.startsWith("⚠ Error:");

  return (
    <div className="flex gap-2.5">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent">
        <Bot className="h-3.5 w-3.5 text-white" />
      </div>
      <div className="min-w-0 flex-1">
        {message.content ? (
          <div
            className={`prose prose-sm prose-invert max-w-none text-[13px] leading-relaxed ${
              isError ? "text-red-400" : "text-foreground"
            }`}
          >
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code: ({ className, children, ...props }) => {
                  const isInline = !className;
                  if (isInline) {
                    return (
                      <code
                        className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[12px] text-accent2"
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  }
                  return (
                    <CodeBlock className={className}>{children}</CodeBlock>
                  );
                },
                p: ({ children }) => (
                  <p className="mb-2 last:mb-0">{children}</p>
                ),
                ul: ({ children }) => (
                  <ul className="mb-2 list-disc pl-4 last:mb-0">{children}</ul>
                ),
                ol: ({ children }) => (
                  <ol className="mb-2 list-decimal pl-4 last:mb-0">
                    {children}
                  </ol>
                ),
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        ) : null}
        {isStreaming && !message.content && (
          <div className="flex items-end gap-1">
            <div className="h-4 w-2 animate-pulse bg-accent" />
          </div>
        )}
        {isStreaming && message.content && (
          <span className="inline-block h-4 w-2 animate-pulse bg-accent" />
        )}
      </div>
    </div>
  );
}
