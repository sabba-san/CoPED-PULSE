import React from 'react';

export function renderInline(text) {
  if (!text) return null;
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[var(--text-primary)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="font-mono text-[12.5px] text-[var(--accent-text)] bg-[var(--bg-subtle)] px-1.5 py-0.5 rounded"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

/**
 * Safe, pure-JSX Markdown renderer for web lesson articles and transcripts.
 * Never uses dangerouslySetInnerHTML.
 */
export function MarkdownContent({ text, className = '' }) {
  if (!text || typeof text !== 'string') return null;

  const lines = text.split(/\r?\n/);
  const blocks = [];
  let listItems = [];

  const flushList = (keySeed) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={`ul-${keySeed}`} className="space-y-1.5 pl-1">
        {listItems.map((item, i) => (
          <li
            key={i}
            className="flex items-start gap-2 text-[13.5px] text-[var(--text-secondary)] leading-relaxed"
          >
            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] shrink-0" />
            <span>{renderInline(item)}</span>
          </li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(idx);
      return;
    }

    if (line.startsWith('### ') || line.startsWith('## ') || line.startsWith('# ')) {
      flushList(idx);
      const heading = line.replace(/^#{1,3}\s+/, '');
      blocks.push(
        <h3
          key={`h-${idx}`}
          className="font-display text-[15px] font-bold text-[var(--text-primary)] pt-1"
        >
          {renderInline(heading)}
        </h3>
      );
      return;
    }

    if (line.startsWith('- ') || line.startsWith('• ')) {
      listItems.push(line.slice(2).trim());
      return;
    }

    flushList(idx);
    blocks.push(
      <p key={`p-${idx}`} className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
        {renderInline(line)}
      </p>
    );
  });

  flushList(lines.length);

  return <div className={`space-y-2.5 ${className}`}>{blocks}</div>;
}
