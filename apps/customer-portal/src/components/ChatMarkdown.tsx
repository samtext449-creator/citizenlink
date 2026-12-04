"use client";

import { useState } from "react";
import type { ElementType, ReactNode } from "react";
import { Check, Copy } from "lucide-react";

// --------------------------------------------------
// Copy button (works on http pages too, with a fallback)
// --------------------------------------------------

async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {}
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function CopyButton({
  text,
  label = "Copy",
  tone = "light",
}: {
  text: string;
  label?: string;
  tone?: "light" | "dark";
}) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    if (await copyToClipboard(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  const colors =
    tone === "dark"
      ? "text-slate-300 hover:bg-slate-700 hover:text-white"
      : "text-slate-500 hover:bg-slate-100 hover:text-slate-800";

  return (
    <button
      onClick={onCopy}
      aria-label={copied ? "Copied" : label}
      title={copied ? "Copied" : label}
      className={`inline-flex items-center gap-1.5 rounded-md p-1.5 text-[13px] transition ${colors}`}
    >
      {copied ? <Check size={15} /> : <Copy size={15} />}
      {copied && <span>Copied</span>}
    </button>
  );
}

// --------------------------------------------------
// Inline formatting: **bold**, *italic*, `code`, [links](https://...)
// --------------------------------------------------

const INLINE_RE = /(\*\*[\s\S]+?\*\*|`[^`\n]+`|\[[^\]\n]+\]\([^)\s]+\)|\*[^\s*][^*\n]*\*)/;

function renderInline(text: string): ReactNode[] {
  return text.split(INLINE_RE).map((tok, i) => {
    if (!tok) return null;

    if (tok.length > 4 && tok.startsWith("**") && tok.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-slate-900">
          {renderInline(tok.slice(2, -2))}
        </strong>
      );
    }
    if (tok.length > 2 && tok.startsWith("`") && tok.endsWith("`")) {
      return (
        <code key={i} className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[0.88em] text-slate-800">
          {tok.slice(1, -1)}
        </code>
      );
    }
    const link = tok.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      return /^(https?:\/\/|mailto:)/i.test(link[2]) ? (
        <a key={i} href={link[2]} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline underline-offset-2 hover:text-blue-900">
          {link[1]}
        </a>
      ) : (
        link[1]
      );
    }
    if (tok.length > 2 && tok.startsWith("*") && tok.endsWith("*") && !tok.startsWith("**")) {
      return <em key={i}>{renderInline(tok.slice(1, -1))}</em>;
    }
    return tok;
  });
}

// --------------------------------------------------
// Block formatting: headings, lists, tables, code, quotes, rules
// --------------------------------------------------

const LIST_RE = /^(\s*)([-*•+]|\d{1,3}[.)])\s+(.*)$/;
const FENCE_RE = /^\s*```\s*([\w+-]*)\s*$/;
const HEAD_RE = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/;
const HR_RE = /^\s*([-*_])(?:\s*\1){2,}\s*$/;
const SEP_RE = /^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)*\|?\s*$/;

type Entry = { indent: number; ordered: boolean; num: number; text: string };
type ListNode = { ordered: boolean; start: number; items: { text: string; children: ListNode[] }[] };

function isBlockStart(line: string, next?: string) {
  return (
    FENCE_RE.test(line) ||
    HEAD_RE.test(line) ||
    HR_RE.test(line) ||
    /^\s*>/.test(line) ||
    LIST_RE.test(line) ||
    (line.includes("|") && next !== undefined && next.includes("-") && SEP_RE.test(next))
  );
}

function splitRow(line: string) {
  let s = line.trim();
  if (s.startsWith("|")) s = s.slice(1);
  if (s.endsWith("|")) s = s.slice(0, -1);
  return s.split("|").map((c) => c.trim());
}

function buildList(entries: Entry[]): ListNode {
  const root: ListNode = { ordered: entries[0].ordered, start: entries[0].num, items: [] };
  const stack: { indent: number; list: ListNode }[] = [{ indent: entries[0].indent, list: root }];

  for (const e of entries) {
    while (stack.length > 1 && e.indent < stack[stack.length - 1].indent) stack.pop();
    let top = stack[stack.length - 1];
    if (e.indent > top.indent && top.list.items.length) {
      const child: ListNode = { ordered: e.ordered, start: e.num, items: [] };
      top.list.items[top.list.items.length - 1].children.push(child);
      stack.push({ indent: e.indent, list: child });
      top = stack[stack.length - 1];
    }
    top.list.items.push({ text: e.text, children: [] });
  }
  return root;
}

function ListView({ list, level = 0 }: { list: ListNode; level?: number }) {
  const Tag: ElementType = list.ordered ? "ol" : "ul";
  return (
    <Tag
      start={list.ordered ? list.start : undefined}
      className={`space-y-2 pl-6 marker:text-slate-500 ${level ? "mt-2" : ""}`}
      style={{ listStyleType: list.ordered ? "decimal" : ["disc", "circle", "square"][level % 3] }}
    >
      {list.items.map((it, i) => (
        <li key={i} className="pl-1">
          {renderInline(it.text)}
          {it.children.map((c, j) => (
            <ListView key={j} list={c} level={level + 1} />
          ))}
        </li>
      ))}
    </Tag>
  );
}

const HEADING_STYLE: Record<number, { size: string; top: number }> = {
  1: { size: "text-[26px] leading-tight", top: 28 },
  2: { size: "text-[22px] leading-snug", top: 26 },
  3: { size: "text-[19px] leading-snug", top: 22 },
  4: { size: "text-[17px] leading-snug", top: 18 },
  5: { size: "text-[16px]", top: 16 },
  6: { size: "text-[16px]", top: 16 },
};

function Heading({ level, text, first }: { level: number; text: string; first: boolean }) {
  const Tag = `h${Math.min(level, 6)}` as ElementType;
  const s = HEADING_STYLE[Math.min(level, 6)];
  return (
    <Tag className={`font-semibold tracking-tight text-slate-900 ${s.size}`} style={{ marginTop: first ? 0 : s.top }}>
      {renderInline(text)}
    </Tag>
  );
}

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  return (
    <div className="overflow-hidden rounded-xl bg-[#0F172A]">
      <div className="flex items-center justify-between bg-[#1E293B] py-1 pl-4 pr-2 text-xs text-slate-300">
        <span>{lang || "code"}</span>
        <CopyButton text={code} label="Copy code" tone="dark" />
      </div>
      <pre className="overflow-x-auto p-4 text-[13.5px] leading-relaxed text-slate-100">
        <code className="font-mono">{code}</code>
      </pre>
    </div>
  );
}

function renderBlocks(src: string): ReactNode[] {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const out: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }

    let m: RegExpMatchArray | null;

    // ```code```
    if ((m = line.match(FENCE_RE))) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
        code.push(lines[i]);
        i++;
      }
      i++;
      out.push(<CodeBlock key={out.length} lang={m[1]} code={code.join("\n")} />);
      continue;
    }

    // # Heading
    if ((m = line.match(HEAD_RE))) {
      out.push(<Heading key={out.length} level={m[1].length} text={m[2]} first={out.length === 0} />);
      i++;
      continue;
    }

    // ---
    if (HR_RE.test(line)) {
      out.push(<hr key={out.length} className="my-6 border-slate-200" />);
      i++;
      continue;
    }

    // | table |
    if (line.includes("|") && lines[i + 1] !== undefined && lines[i + 1].includes("-") && SEP_RE.test(lines[i + 1])) {
      const header = splitRow(line);
      const align = splitRow(lines[i + 1]).map((c) =>
        c.startsWith(":") && c.endsWith(":") ? "center" : c.endsWith(":") ? "right" : "left"
      ) as ("left" | "center" | "right")[];
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim() && lines[i].includes("|")) {
        rows.push(splitRow(lines[i]));
        i++;
      }
      out.push(
        <div key={out.length} className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[420px] border-collapse text-left text-[14.5px] leading-snug">
            <thead className="bg-slate-50">
              <tr>
                {header.map((h, c) => (
                  <th key={c} className="border-b border-slate-200 px-4 py-2.5 font-semibold text-slate-800" style={{ textAlign: align[c] }}>
                    {renderInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri} className="border-b border-slate-100 last:border-0">
                  {header.map((_, c) => (
                    <td key={c} className="px-4 py-2.5 align-top text-slate-700" style={{ textAlign: align[c] }}>
                      {renderInline(r[c] ?? "")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // > quote
    if (/^\s*>/.test(line)) {
      const q: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) {
        q.push(lines[i].replace(/^\s*>\s?/, ""));
        i++;
      }
      out.push(
        <blockquote key={out.length} className="space-y-3 border-l-4 border-slate-300 pl-4 text-slate-600">
          {renderBlocks(q.join("\n"))}
        </blockquote>
      );
      continue;
    }

    // - bullets and 1. numbers (with nesting)
    if (LIST_RE.test(line)) {
      const entries: Entry[] = [];
      while (i < lines.length) {
        const l = lines[i];
        const lm = l.match(LIST_RE);
        if (lm) {
          entries.push({
            indent: lm[1].replace(/\t/g, "    ").length,
            ordered: /\d/.test(lm[2]),
            num: parseInt(lm[2], 10) || 1,
            text: lm[3],
          });
          i++;
          continue;
        }
        if (!l.trim()) {
          let k = i + 1;
          while (k < lines.length && !lines[k].trim()) k++;
          if (k < lines.length && (LIST_RE.test(lines[k]) || (/^\s{2,}\S/.test(lines[k]) && !FENCE_RE.test(lines[k])))) {
            i = k;
            continue;
          }
          break;
        }
        if (/^\s{2,}\S/.test(l) && !FENCE_RE.test(l)) {
          entries[entries.length - 1].text += " " + l.trim();
          i++;
          continue;
        }
        break;
      }
      out.push(<ListView key={out.length} list={buildList(entries)} />);
      continue;
    }

    // paragraph
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !(para.length && isBlockStart(lines[i], lines[i + 1]))) {
      para.push(lines[i]);
      i++;
    }
    out.push(
      <p key={out.length} className="whitespace-pre-line">
        {renderInline(para.join("\n"))}
      </p>
    );
  }

  return out;
}

export function MarkdownText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div className={`space-y-4 text-[16px] leading-[1.75] text-slate-800 ${className}`}>
      {renderBlocks(text)}
    </div>
  );
}