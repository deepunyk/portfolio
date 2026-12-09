import type { Components } from "react-markdown";
import type { ReactNode } from "react";

import { MarkdownAsync } from "react-markdown";
import rehypePrettyCode from "rehype-pretty-code";
import remarkGfm from "remark-gfm";

const components: Components = {
  h2: ({ children }) => <h2 className="mt-12 text-2xl">{children}</h2>,
  h3: ({ children }) => <h3 className="mt-8 text-xl">{children}</h3>,
  p: ({ children }) => <p className="mt-5 text-[16px] leading-[1.8]">{children}</p>,
  ul: ({ children }) => <ul className="mt-5 list-disc space-y-2 pl-6">{children}</ul>,
  ol: ({ children }) => <ol className="mt-5 list-decimal space-y-2 pl-6">{children}</ol>,
  li: ({ children }) => <li className="text-[16px] leading-[1.8]">{children}</li>,
  hr: () => <hr className="mt-10 border-[var(--border)]" />,
  table: ({ children }) => (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border-b border-[var(--border)] py-2 pr-4 text-left font-medium">{children}</th>
  ),
  td: ({ children }) => (
    <td className="border-b border-[var(--border)] py-2 pr-4 align-top text-[var(--muted)]">
      {children}
    </td>
  ),
  blockquote: ({ children }) => (
    <blockquote className="mt-5 border-l-2 border-[var(--border)] pl-4 italic text-[var(--muted)]">
      {children}
    </blockquote>
  ),
  a: ({ href, children }) => {
    const external = href?.startsWith("http");
    return (
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className="prose-link"
      >
        {children}
      </a>
    );
  },
  // Images sit inside a <p>, so the wrapper and caption are spans. The Markdown title becomes the caption.
  img: ({ src, alt, title }) => (
    <span className="mt-8 mb-2 block">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={typeof src === "string" ? src : undefined}
        alt={alt ?? ""}
        loading="lazy"
        className="mx-auto block h-auto max-h-[36rem] w-auto max-w-full rounded-lg border border-[var(--border)]"
      />
      {title ? <span className="mt-2 block text-sm text-[var(--muted)]">{title}</span> : null}
    </span>
  ),
  // Block code is handled by rehype-pretty-code (it adds data-language); only inline code is styled here.
  code: ({ children, className, node, ...props }) => {
    void node;
    if (className || "data-language" in props) {
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    }
    return <code className="rounded bg-[var(--code-bg)] px-1.5 py-0.5 text-[0.85em]">{children}</code>;
  },
  pre: ({ children, node, ...props }) => {
    void node;
    return (
      <pre
        {...props}
        className="mt-5 overflow-x-auto rounded-lg bg-[var(--pre-bg)] p-4 text-sm leading-relaxed text-[var(--pre-fg)] [&_code]:bg-transparent [&_code]:p-0"
      >
        {children as ReactNode}
      </pre>
    );
  },
};

export function Markdown({ children }: { children: string }) {
  return (
    <MarkdownAsync
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[[rehypePrettyCode, { theme: "github-dark-dimmed", keepBackground: false }]]}
      components={components}
    >
      {children}
    </MarkdownAsync>
  );
}
