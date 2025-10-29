import { useMemo, ReactNode } from "react";
import CodeBlock from "./CodeBlock";

interface MarkdownRendererProps {
  content: string;
}

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const elements = useMemo(() => {
    const parts: ReactNode[] = [];
    let lastIndex = 0;
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;

    let match;
    while ((match = codeBlockRegex.exec(content)) !== null) {
      // Add text before code block
      if (match.index > lastIndex) {
        const textBefore = content.substring(lastIndex, match.index);
        parts.push(
          <div key={`text-${lastIndex}`} className="prose prose-sm dark:prose-invert max-w-none">
            {renderInlineMarkdown(textBefore) as ReactNode}
          </div>
        );
      }

      // Add code block
      const language = match[1] || "plaintext";
      const code = match[2].trim();
      parts.push(
        <CodeBlock key={`code-${match.index}`} code={code} language={language} />
      );

      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < content.length) {
      const textAfter = content.substring(lastIndex);
      parts.push(
        <div key={`text-${lastIndex}`} className="prose prose-sm dark:prose-invert max-w-none">
          {renderInlineMarkdown(textAfter) as ReactNode}
        </div>
      );
    }

    return parts.length > 0 ? parts : [
      <div key="empty" className="prose prose-sm dark:prose-invert max-w-none">
        {renderInlineMarkdown(content) as ReactNode}
      </div>
    ];
  }, [content]);

  return <div className="space-y-2">{elements as ReactNode}</div>;
}

function renderInlineMarkdown(text: string): ReactNode {
  // Handle bold, italic, links, and inline code
  const parts: ReactNode[] = [];
  let lastIndex = 0;

  // Combined regex for bold, italic, inline code, and links
  const regex = /(\*\*.*?\*\*)|(\*.*?\*)|(`.*?`)|(\[.*?\]\(.*?\))/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    // Add text before match
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }

    const matched = match[0];

    if (matched.startsWith("**") && matched.endsWith("**")) {
      // Bold
      const boldText = matched.slice(2, -2);
      parts.push(
        <strong key={`bold-${match.index}`} className="font-bold">
          {boldText}
        </strong>
      );
    } else if (matched.startsWith("*") && matched.endsWith("*")) {
      // Italic
      const italicText = matched.slice(1, -1);
      parts.push(
        <em key={`italic-${match.index}`} className="italic">
          {italicText}
        </em>
      );
    } else if (matched.startsWith("`") && matched.endsWith("`")) {
      // Inline code
      const codeText = matched.slice(1, -1);
      parts.push(
        <code
          key={`inline-code-${match.index}`}
          className="bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-sm font-mono text-slate-900 dark:text-slate-100"
        >
          {codeText}
        </code>
      );
    } else if (matched.startsWith("[") && matched.includes("](")) {
      // Link
      const linkMatch = matched.match(/\[(.*?)\]\((.*?)\)/);
      if (linkMatch) {
        const [, linkText, linkUrl] = linkMatch;
        parts.push(
          <a
            key={`link-${match.index}`}
            href={linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            {linkText}
          </a>
        );
      }
    }

    lastIndex = match.index + matched.length;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts.length > 0 ? <>{parts}</> : (text as ReactNode);
}
