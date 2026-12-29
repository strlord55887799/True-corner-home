import Link from "next/link";
import type { ReactNode } from "react";

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /\*\*([\s\S]+?)\*\*|\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    if (match[1]) {
      nodes.push(<strong key={key}>{renderInline(match[1])}</strong>);
    } else if (match[2] && match[3]) {
      const href = match[3];
      const safe = href.startsWith("/") || href.startsWith("https://") || href.startsWith("http://");
      if (!safe) {
        nodes.push(match[2]);
      } else if (href.startsWith("http")) {
        nodes.push(
          <a key={key} href={href} className="text-forest underline">
            {match[2]}
          </a>,
        );
      } else {
        nodes.push(
          <Link key={key} href={href} className="text-forest underline">
            {match[2]}
          </Link>,
        );
      }
    }
    key += 1;
    last = match.index + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export function GuideBody({ markdown }: { markdown: string }) {
  const blocks = markdown.split(/\n\s*\n/);
  return (
    <div className="mt-6 space-y-4 text-base leading-7">
      {blocks.map((block) => {
        const lines = block.split("\n").filter(Boolean);
        if (lines[0]?.startsWith("### ")) {
          return (
            <h3 key={block} className="pt-1 font-serif text-xl text-forest">
              {lines[0].slice(4)}
            </h3>
          );
        }
        if (lines[0]?.startsWith("## ")) {
          return (
            <h2 key={block} className="pt-2 font-serif text-2xl text-forest">
              {lines[0].slice(3)}
            </h2>
          );
        }
        if (lines.length > 1 && lines.every((line) => line.startsWith("|"))) {
          const rows = lines
            .filter((line) => !/^\|\s*-+/.test(line))
            .map((line) => line.split("|").slice(1, -1).map((cell) => cell.trim()));
          const [header, ...body] = rows;
          return (
            <table key={block} className="w-full border-collapse text-left text-sm">
              <thead>
                <tr>
                  {header.map((cell) => (
                    <th key={cell} className="border border-line px-3 py-2">
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {body.map((row) => (
                  <tr key={row.join("-")}>
                    {row.map((cell) => (
                      <td key={cell} className="border border-line px-3 py-2">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          );
        }
        if (lines.every((line) => /^\d+\.\s/.test(line) || /^[-*]\s/.test(line))) {
          const ordered = /^\d+\.\s/.test(lines[0]);
          const List = ordered ? "ol" : "ul";
          return (
            <List key={block} className={`space-y-2 pl-5 ${ordered ? "list-decimal" : "list-disc"}`}>
              {lines.map((line) => (
                <li key={line}>{renderInline(line.replace(/^\d+\.\s/, "").replace(/^[-*]\s/, ""))}</li>
              ))}
            </List>
          );
        }
        return <p key={block}>{renderInline(lines.join(" "))}</p>;
      })}
    </div>
  );
}
