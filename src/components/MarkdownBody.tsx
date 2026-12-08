import React from 'react';

// Minimal Markdown for agent-written articles: ## / ### headings, paragraphs, - and 1. lists, **bold**,
// *italic* and [links](https://...). Builds React elements (no raw HTML), so article text can't inject
// markup. Links that aren't http(s) (for example internal urn: source IDs) are shown as plain text.

const INLINE = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)\s]+\))/g;

function inline(text: string, keyBase: string): React.ReactNode[] {
  return text.split(INLINE).filter(Boolean).map((part, i) => {
    const key = `${keyBase}-${i}`;
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={key} className="text-[#111111]">{part.slice(2, -2)}</strong>;
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <em key={key}>{part.slice(1, -1)}</em>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (link) {
      const [, label, href] = link;
      if (!/^https?:\/\//.test(href)) return <span key={key}>{label}</span>;
      return (
        <a key={key} href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 decoration-[#111111]/40 hover:decoration-[#111111]">
          {label}
        </a>
      );
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

export const MarkdownBody: React.FC<{ markdown: string }> = ({ markdown }) => {
  const blocks = markdown.replace(/\r\n/g, '\n').split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <>
      {blocks.map((block, b) => {
        const key = `md-${b}`;
        const heading = /^(#{2,4})\s+(.+)$/.exec(block);
        if (heading && !block.includes('\n')) {
          const Tag = heading[1].length === 2 ? 'h2' : 'h3';
          return (
            <Tag key={key} className={Tag === 'h2' ? 'font-editorial text-2xl pt-4 text-[#111111]' : 'font-editorial text-xl pt-2 text-[#111111]'}>
              {inline(heading[2], key)}
            </Tag>
          );
        }
        const lines = block.split('\n');
        if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
          return (
            <ul key={key} className="list-disc space-y-1 pl-6">
              {lines.map((l, i) => <li key={i}>{inline(l.replace(/^\s*[-*]\s+/, ''), `${key}-${i}`)}</li>)}
            </ul>
          );
        }
        if (lines.every((l) => /^\s*\d+[.)]\s+/.test(l))) {
          return (
            <ol key={key} className="list-decimal space-y-1 pl-6">
              {lines.map((l, i) => <li key={i}>{inline(l.replace(/^\s*\d+[.)]\s+/, ''), `${key}-${i}`)}</li>)}
            </ol>
          );
        }
        return <p key={key}>{inline(lines.join(' '), key)}</p>;
      })}
    </>
  );
};
