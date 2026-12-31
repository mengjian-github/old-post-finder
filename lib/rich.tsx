import type { ReactNode } from "react";

// Render approved copy that carries inline markdown links [label](/path) and
// `code` spans, keeping the prose otherwise verbatim.
export function RichText({ text }: { text: string }) {
  const value = String(text ?? "");
  const parts: ReactNode[] = [];
  const pattern = /\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = pattern.exec(value)) !== null) {
    if (match.index > last) parts.push(value.slice(last, match.index));
    if (match[1] !== undefined && match[2] !== undefined) {
      parts.push(
        <a key={`l${key++}`} href={match[2]}>
          {match[1]}
        </a>,
      );
    } else if (match[3] !== undefined) {
      parts.push(
        <code key={`c${key++}`} className="cf-mono">
          {match[3]}
        </code>,
      );
    }
    last = match.index + match[0].length;
  }
  if (last < value.length) parts.push(value.slice(last));
  return <>{parts}</>;
}
