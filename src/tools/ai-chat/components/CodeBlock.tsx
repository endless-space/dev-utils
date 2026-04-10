import { useState } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Check, Copy } from "lucide-react";

interface CodeBlockProps {
  className?: string;
  children?: React.ReactNode;
}

export function CodeBlock({ className, children }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || "");
  const language = match ? match[1] : "text";
  const code = String(children).replace(/\n$/, "");

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-2 overflow-hidden rounded-md border border-border text-[13px]">
      <div className="flex items-center justify-between bg-[#16162a] px-3 py-1.5">
        <span className="font-mono text-[11px] text-text-tertiary">
          {language}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-text-tertiary transition-colors hover:bg-white/10 hover:text-text-secondary"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3" />
              <span className="text-[10px]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span className="text-[10px]">Copy</span>
            </>
          )}
        </button>
      </div>
      <SyntaxHighlighter
        language={language}
        style={oneDark}
        customStyle={{
          margin: 0,
          padding: 12,
          background: "#1a1a2e",
          fontSize: 12,
          lineHeight: 1.6,
        }}
        codeTagProps={{
          style: { fontFamily: '"JetBrains Mono", monospace' },
        }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}
