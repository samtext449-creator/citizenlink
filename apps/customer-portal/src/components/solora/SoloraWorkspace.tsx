"use client";

import { useState, useEffect, useRef, useMemo, useId } from "react";
import { useProfileGate } from "../ProfileGate";
import { MarkdownText, CopyButton } from "../ChatMarkdown";
import PluginsPage from "../PluginsPage";
import {
  AlertCircle, ArrowDown, ArrowRight, ArrowUp, Bookmark, Calculator,
  Calendar, CalendarClock, Check, CheckCircle2, ChevronLeft, ChevronRight,
  Clock3, Database, FileSpreadsheet, FileText, FolderOpen, GitBranch, Globe,
  Landmark, Loader2, Lock, Mail, MessageSquare, Monitor, Paperclip, PanelLeftClose,
  PanelLeftOpen, Plug, Plus, Search as SearchIcon, SquarePen, Trash2, Workflow as WorkflowIcon, X,
} from "lucide-react";

// ---------- constants ----------
const INK = "#0B1B36";
const PAGE_BG = "#F8FAFC";
const LINE = "#E2E8F0";
const MUTED = "#64748B";
const BORDER = "#CBD5E1";
const ACCENT = "#0E8A63";

const QUICK_PROMPTS = [
  "File my monthly nil returns",
  "Automate rental income tax",
  "Calculate VAT from my sales",
];

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_SOLARA_API_URL || "https://xecoflow-2gen.onrender.com"
).replace(/\/+$/, "");
const THREADS_STORAGE_KEY = "solora_workspace_threads";

type ChatAction =
  | { id: string; label: string; kind: "navigate"; to: string }
  | { id: string; label: string; kind: "prompt"; prompt: string };

type StructuredEmail = {
  id: string; sender: string; email: string; subject: string;
  date: string; snippet: string; isLatest?: boolean;
};
type StructuredOptions = {
  question: string;
  choices: { id: string; label: string; value: string }[];
};
type Msg = {
  id: string; role: "user" | "assistant"; text: string;
  actions?: ChatAction[]; emails?: StructuredEmail[];
  options?: StructuredOptions; seconds?: number; workflow?: WorkflowDesign;
};
type Thread = { id: string; title: string; sessionId: string | null; messages: Msg[] };
type AgentReply = {
  text: string; actions?: ChatAction[]; emails?: StructuredEmail[];
  options?: StructuredOptions; agent?: string; model?: string; workflow?: WorkflowDesign;
};
interface ApiResponse<T = any> {
  success?: boolean; message?: string;
  error?: { message?: string; code?: string } | string; data?: T;
}
interface GuestSession { sessionId: string; expiresIn: number; }

function normalizeActions(raw: unknown): ChatAction[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: ChatAction[] = [];
  raw.forEach((a: any, i: number) => {
    if (!a || typeof a.label !== "string") return;
    const id = typeof a.id === "string" ? a.id : `action_${i}`;
    if (a.kind === "prompt" && typeof a.prompt === "string") out.push({ id, label: a.label, kind: "prompt", prompt: a.prompt });
    else if (a.kind === "navigate" && typeof a.to === "string" && !a.to.startsWith("//")) out.push({ id, label: a.label, kind: "navigate", to: a.to });
    else if (typeof a.page === "string") out.push({ id, label: a.label, kind: "navigate", to: a.page });
  });
  return out.length ? out : undefined;
}
function normalizeEmails(raw: unknown): StructuredEmail[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  return raw.filter((e: any) => e && typeof e === "object" && typeof e.id === "string").map((e: any) => ({
    id: e.id, sender: str(e.sender) || str(e.email) || "Unknown sender", email: str(e.email),
    subject: str(e.subject) || "(no subject)", date: str(e.date), snippet: str(e.snippet), isLatest: e.isLatest === true,
  }));
}
function normalizeOptions(raw: any): StructuredOptions | undefined {
  if (!raw || typeof raw.question !== "string" || !Array.isArray(raw.choices)) return undefined;
  const choices = raw.choices.filter((c: any) => c && typeof c.label === "string").map((c: any, i: number) => ({
    id: typeof c.id === "string" ? c.id : `choice_${i}`, label: c.label,
    value: typeof c.value === "string" ? c.value : c.label,
  }));
  return choices.length >= 2 ? { question: raw.question, choices } : undefined;
}
async function readApiResponse<T>(r: Response): Promise<ApiResponse<T>> {
  try { return await r.json(); } catch { throw new Error(`Backend returned invalid response (HTTP ${r.status}).`); }
}
function getErrorMessage(result: ApiResponse): string {
  if (typeof result.error === "string") return result.error;
  return result.error?.message || result.message || "Solora could not process your request.";
}
async function createGuestSession(): Promise<GuestSession> {
  const res = await fetch(`${API_BASE_URL}/api/guest/session`, {
    method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ clientId: "solora-web", userAgent: "browser" }),
  });
  const result = await readApiResponse<GuestSession>(res);
  if (!res.ok || !result.success || !result.data?.sessionId) throw new Error(getErrorMessage(result));
  return result.data;
}
async function sendChatMessage(message: string, sessionId: string): Promise<AgentReply> {
  let taxflowUserId: number | undefined;
  try {
    const storedId = localStorage.getItem("taxflow_user_id");
    if (storedId) taxflowUserId = parseInt(storedId, 10);
  } catch {}
  const res = await fetch(`${API_BASE_URL}/api/guest/chat`, {
    method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ sessionId, message, taxflowUserId }),
  });
  const result = await readApiResponse<any>(res);
  if (!res.ok || !result.success) {
    const err = new Error(getErrorMessage(result));
    (err as Error & { status?: number }).status = res.status;
    throw err;
  }
  if (!result.data?.message) throw new Error("Solora returned a successful response without a message.");
  return {
    text: result.data.message, agent: result.data.agent, model: result.data.model,
    actions: normalizeActions(result.data.actions), emails: normalizeEmails(result.data.emails),
    options: normalizeOptions(result.data.options), workflow: parseDesign(result.data.workflow),
  };
}
async function askAgent(message: string, sessionId: string): Promise<{ reply: AgentReply; newSessionId?: string }> {
  try { return { reply: await sendChatMessage(message, sessionId) }; }
  catch (error) {
    const status = (error as Error & { status?: number }).status;
    if (status !== 404) throw error;
    const newSession = await createGuestSession();
    const reply = await sendChatMessage(message, newSession.sessionId);
    return { reply, newSessionId: newSession.sessionId };
  }
}
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
function threadTitle(text: string) {
  const t = text.trim().replace(/\s+/g, " ");
  return t.length > 32 ? `${t.slice(0, 32)}…` : t;
}

// ---------- Typing headline ----------
function TypingHeadline({ name }: { name: string }) {
  const full = `What do you want to automate ${name}?`;
  const [count, setCount] = useState(0);
  useEffect(() => {
    setCount(0);
    const t = setInterval(() => {
      setCount((c) => { if (c >= full.length) { clearInterval(t); return c; } return c + 1; });
    }, 55);
    return () => clearInterval(t);
  }, [full]);
  const typed = full.slice(0, count);
  const start = full.indexOf("automate");
  const end = start + "automate".length;
  const done = count >= full.length;
  return (
    <span className="relative block">
      <span className="invisible block" aria-hidden>{full}</span>
      <span className="absolute inset-0 block">
        {typed.slice(0, start)}
        <span style={{ color: ACCENT }}>{typed.slice(start, end)}</span>
        {typed.slice(end)}
        <span className={`ml-0.5 inline-block h-[0.85em] w-[3px] align-[-0.08em] ${done ? "animate-pulse" : ""}`} style={{ backgroundColor: INK }} />
      </span>
    </span>
  );
}

// ---------- PromptBox ----------
type ToolId = "web" | "gmail" | "calendar";
type PromptSubmit = { files: File[]; tools: ToolId[] };
const MAX_FILES = 5;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const LINE_PX = 24;
const MAX_TEXTAREA_PX = 200;
const ACCEPTED_FILES = "image/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt";
const TOOL_META: Record<ToolId, { label: string; hint: string; icon: React.ElementType }> = {
  web: { label: "Web search", hint: "Search the web for current info", icon: Globe },
  gmail: { label: "Gmail", hint: "Read and manage Gmail", icon: Mail },
  calendar: { label: "Google Calendar", hint: "Manage events", icon: Calendar },
};
const fileKey = (f: File) => `${f.name}-${f.size}-${f.lastModified}`;
function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
function AttachmentChip({ file, onRemove }: { file: File; onRemove: () => void }) {
  const isImage = file.type.startsWith("image/");
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    if (!isImage) return;
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file, isImage]);
  return (
    <div className="group flex max-w-[220px] items-center gap-2 rounded-xl bg-white py-1.5 pl-1.5 pr-1 shadow-sm" style={{ border: `1px solid ${LINE}` }}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg" style={{ backgroundColor: "#F1F5F9", color: MUTED }}>
        {isImage && src ? <img src={src} alt="" className="h-full w-full object-cover" /> : <FileText size={17} />}
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block truncate text-[12.5px] font-medium" style={{ color: INK }}>{file.name}</span>
        <span className="block text-[11px]" style={{ color: MUTED }}>{formatBytes(file.size)}</span>
      </span>
      <button type="button" onClick={onRemove} aria-label={`Remove ${file.name}`} className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition hover:bg-slate-100" style={{ color: MUTED }}>
        <X size={13} />
      </button>
    </div>
  );
}

function PromptBox({
  value, onChange, onSubmit, disabled, placeholder, rows = 1, inputRef,
}: {
  value: string; onChange: (v: string) => void; onSubmit: (payload?: PromptSubmit) => void;
  disabled?: boolean; placeholder: string; rows?: number;
  inputRef?: React.RefObject<HTMLTextAreaElement | null>;
}) {
  const innerRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const menuWrapRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [tools, setTools] = useState<ToolId[]>([]);
  const [error, setError] = useState<string | null>(null);

  const setRefs = (el: HTMLTextAreaElement | null) => {
    innerRef.current = el;
    if (inputRef) (inputRef as React.MutableRefObject<HTMLTextAreaElement | null>).current = el;
  };
  useEffect(() => {
    const el = innerRef.current; if (!el) return;
    el.style.height = "auto";
    const next = Math.min(el.scrollHeight, MAX_TEXTAREA_PX);
    el.style.height = `${next}px`;
    el.style.overflowY = el.scrollHeight > MAX_TEXTAREA_PX ? "auto" : "hidden";
  }, [value, rows]);
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => { if (!menuWrapRef.current?.contains(e.target as Node)) setMenuOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [menuOpen]);

  function addFiles(incoming: File[]) {
    if (incoming.length === 0) return;
    setError(null);
    const tooBig = incoming.filter((f) => f.size > MAX_FILE_BYTES);
    const ok = incoming.filter((f) => f.size <= MAX_FILE_BYTES);
    setFiles((prev) => {
      const seen = new Set(prev.map(fileKey));
      const merged = [...prev, ...ok.filter((f) => !seen.has(fileKey(f)))];
      if (merged.length > MAX_FILES) setError(`You can attach up to ${MAX_FILES} files.`);
      return merged.slice(0, MAX_FILES);
    });
    if (tooBig.length > 0) setError(`${tooBig[0].name} is larger than ${MAX_FILE_BYTES / (1024 * 1024)} MB.`);
  }
  function onFilesPicked(e: React.ChangeEvent<HTMLInputElement>) {
    addFiles(Array.from(e.target.files ?? []));
    e.target.value = "";
  }
  function toggleTool(id: ToolId) {
    setTools((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));
    setMenuOpen(false);
    innerRef.current?.focus();
  }
  const canSend = !disabled && value.trim().length > 0;
  function submit() {
    if (!canSend) return;
    onSubmit({ files, tools });
    setFiles([]);
    setError(null);
  }
  const hasChips = files.length > 0 || tools.length > 0;

  return (
    <div className="relative">
      <div className="rounded-[26px] bg-[#FCFCFC] shadow-[0_2px_12px_rgba(11,27,54,0.06)] transition-shadow focus-within:shadow-[0_4px_20px_rgba(11,27,54,0.10)]" style={{ border: `1px solid ${BORDER}` }}>
        {hasChips && (
          <div className="flex flex-wrap gap-2 px-3 pt-3">
            {files.map((f) => (
              <AttachmentChip key={fileKey(f)} file={f} onRemove={() => setFiles((prev) => prev.filter((x) => fileKey(x) !== fileKey(f)))} />
            ))}
            {tools.map((id) => {
              const { label, icon: Icon } = TOOL_META[id];
              return (
                <span key={id} className="inline-flex items-center gap-1.5 rounded-full py-1.5 pl-3 pr-1.5 text-[12.5px] font-medium" style={{ backgroundColor: "#E6EEE8", color: "#1E6B4F" }}>
                  <Icon size={13} />
                  {label}
                  <button type="button" onClick={() => setTools((prev) => prev.filter((t) => t !== id))} aria-label={`Remove ${label}`} className="flex h-5 w-5 items-center justify-center rounded-full transition hover:bg-black/10">
                    <X size={12} />
                  </button>
                </span>
              );
            })}
          </div>
        )}
        <div className="flex items-end gap-1.5 p-2.5">
          <div ref={menuWrapRef} className="relative shrink-0">
            <button type="button" onClick={() => setMenuOpen((o) => !o)} aria-label="Add attachments and tools" aria-haspopup="menu" aria-expanded={menuOpen} className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-slate-100" style={{ border: `1px solid ${LINE}`, color: INK }}>
              <Plus size={18} className={`transition-transform duration-200 ${menuOpen ? "rotate-45" : ""}`} />
            </button>
            {menuOpen && (
              <div role="menu" className="absolute bottom-full left-0 z-30 mb-2 w-[290px] origin-bottom-left rounded-2xl bg-white p-1.5 shadow-[0_8px_30px_rgba(11,27,54,0.16)]" style={{ border: `1px solid ${LINE}` }}>
                <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); fileInputRef.current?.click(); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-100">
                  <Paperclip size={18} style={{ color: "#475569" }} />
                  <span className="text-[14px] font-medium" style={{ color: INK }}>Add photos &amp; files</span>
                </button>
                <div className="mx-2 my-1 h-px" style={{ backgroundColor: LINE }} />
                {(Object.keys(TOOL_META) as ToolId[]).map((id) => {
                  const { label, hint, icon: Icon } = TOOL_META[id];
                  const on = tools.includes(id);
                  return (
                    <button key={id} type="button" role="menuitemcheckbox" aria-checked={on} onClick={() => toggleTool(id)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-100">
                      <Icon size={18} style={{ color: "#475569" }} />
                      <span className="min-w-0 flex-1 leading-tight">
                        <span className="block text-[14px] font-medium" style={{ color: INK }}>{label}</span>
                        <span className="block text-[12px]" style={{ color: MUTED }}>{hint}</span>
                      </span>
                      {on && <Check size={16} style={{ color: ACCENT }} />}
                    </button>
                  );
                })}
              </div>
            )}
            <input ref={fileInputRef} type="file" multiple accept={ACCEPTED_FILES} onChange={onFilesPicked} className="hidden" tabIndex={-1} />
          </div>
          <textarea
            ref={setRefs} value={value} onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }}
            onPaste={(e) => { const pasted = Array.from(e.clipboardData.files); if (pasted.length > 0) { e.preventDefault(); addFiles(pasted); } }}
            rows={1} placeholder={placeholder} style={{ minHeight: rows * LINE_PX + 12 }}
            className="min-w-0 flex-1 resize-none bg-transparent px-2 py-1.5 text-[15px] leading-6 text-slate-800 outline-none placeholder:text-[#94A3B8]"
          />
          <button type="button" onClick={submit} disabled={!canSend} aria-label="Send" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition disabled:cursor-not-allowed" style={canSend ? { backgroundColor: INK, color: "#FFFFFF" } : { backgroundColor: "#E2E8F0", color: "#94A3B8" }}>
            {disabled ? <Loader2 size={16} className="animate-spin" /> : <ArrowUp size={17} strokeWidth={2.4} />}
          </button>
        </div>
      </div>
      {error && <p className="mt-1.5 px-3 text-xs text-red-600" role="alert">{error}</p>}
    </div>
  );
}

// ---------- EmailCards + OptionsPicker ----------
function EmailCards({ emails }: { emails: StructuredEmail[] }) {
  if (emails.length === 0) return null;
  return (
    <ul className="mt-4 space-y-2.5">
      {emails.map((e) => (
        <li key={e.id} className="rounded-2xl bg-white p-3.5 shadow-[0_1px_3px_rgba(11,27,54,0.05)]" style={{ border: `1px solid ${LINE}` }}>
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold" style={{ backgroundColor: "#E6EEE8", color: "#1E6B4F" }} aria-hidden>
              {(e.sender || e.email || "?").charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-3">
                <p className="truncate text-[14px] font-semibold" style={{ color: INK }}>{e.sender}</p>
                <span className="shrink-0 text-[12px]" style={{ color: MUTED }}>{e.date}</span>
              </div>
              {e.email && <p className="truncate text-[12px]" style={{ color: MUTED }}>{e.email}</p>}
              <p className="mt-1.5 flex items-center gap-2 text-[14px] font-medium" style={{ color: INK }}>
                <span className="min-w-0 truncate">{e.subject}</span>
                {e.isLatest && <span className="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold" style={{ backgroundColor: "#E6EEE8", color: "#1E6B4F" }}>Latest</span>}
              </p>
              {e.snippet && <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug" style={{ color: MUTED }}>{e.snippet}</p>}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function OptionsPicker({ options, onPick }: { options: StructuredOptions; onPick: (value: string) => void }) {
  const name = useId();
  const [selected, setSelected] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  return (
    <div className="mt-4 rounded-2xl bg-white p-4" style={{ border: `1px solid ${LINE}` }}>
      <p className="text-[14px] font-semibold" style={{ color: INK }}>{options.question}</p>
      <div role="radiogroup" aria-label={options.question} className="mt-3 space-y-2">
        {options.choices.map((c) => {
          const on = selected === c.id;
          return (
            <label key={c.id} className={`flex cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] transition ${sent ? "cursor-default opacity-60" : "hover:bg-slate-50"}`} style={{ border: `1px solid ${on ? INK : LINE}`, color: INK }}>
              <input type="radio" name={name} checked={on} disabled={sent} onChange={() => setSelected(c.id)} className="h-4 w-4 accent-[#0B1B36]" />
              {c.label}
            </label>
          );
        })}
      </div>
      <button
        onClick={() => { const choice = options.choices.find((c) => c.id === selected); if (!choice || sent) return; setSent(true); onPick(choice.value); }}
        disabled={!selected || sent}
        className="mt-3 inline-flex items-center gap-2 rounded-md px-4 py-2 text-[14px] font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        style={{ backgroundColor: INK }}
      >
        {sent ? "Sent" : "Continue"} {!sent && <ArrowRight size={14} />}
      </button>
    </div>
  );
}

// ---------- Workflow design types ----------
type DesignNode = {
  id: string; kind?: "trigger" | "step" | "agent"; label: string;
  description?: string; icon?: string; x?: number; y?: number;
  tools?: { label: string; icon?: string }[];
};
type WorkflowDesign = {
  templateId: string; name: string; summary?: string; schedule?: string;
  price?: number; requires?: string; nodes: DesignNode[]; edges: [string, string][];
};
const DESIGN_ICONS: Record<string, React.ElementType> = {
  schedule: CalendarClock, spreadsheet: FileSpreadsheet, document: FileText,
  ai: WorkflowIcon, branch: GitBranch, tax: Landmark, email: Mail,
  calculator: Calculator, memory: Database, drive: FolderOpen,
};
const iconFor = (key?: string): React.ElementType => (key && DESIGN_ICONS[key]) || FileText;
function parseDesign(raw: any): WorkflowDesign | undefined {
  if (!raw || typeof raw.templateId !== "string" || typeof raw.name !== "string") return undefined;
  if (!Array.isArray(raw.nodes) || raw.nodes.length === 0 || !Array.isArray(raw.edges)) return undefined;
  const nodes = raw.nodes.filter((n: any) => n && typeof n.id === "string" && typeof n.label === "string");
  if (nodes.length === 0) return undefined;
  const ids = new Set(nodes.map((n: any) => n.id));
  const edges = raw.edges.filter((e: any) => Array.isArray(e) && e.length === 2 && ids.has(e[0]) && ids.has(e[1])) as [string, string][];
  return { ...raw, nodes, edges };
}
function latestDesign(msgs: Msg[]): WorkflowDesign | null {
  for (let i = msgs.length - 1; i >= 0; i--) if (msgs[i].role === "assistant" && msgs[i].workflow) return msgs[i].workflow!;
  return null;
}
type Placed = DesignNode & { kind: "trigger" | "step" | "agent"; cx: number; cy: number; w: number; h: number };
function layoutDesign(design: WorkflowDesign) {
  const S = 64;
  const base = design.nodes.map((n) => { const kind = n.kind ?? "step"; return { ...n, kind, w: kind === "agent" ? 190 : S, h: S }; });
  const explicit = base.every((n) => typeof n.x === "number" && typeof n.y === "number");
  let nodes: Placed[]; let w: number; let h: number;
  if (explicit) {
    nodes = base.map((n) => ({ ...n, cx: n.x as number, cy: n.y as number }));
    w = Math.max(...nodes.map((n) => n.cx + n.w / 2)) + 60;
    h = Math.max(...nodes.map((n) => n.cy + n.h / 2)) + 120;
  } else {
    const incoming: Record<string, string[]> = {};
    base.forEach((n) => (incoming[n.id] = []));
    design.edges.forEach(([a, b]) => incoming[b].push(a));
    const layer: Record<string, number> = {};
    const depth = (id: string, trail: string[]): number => {
      if (layer[id] !== undefined) return layer[id];
      if (trail.includes(id)) return 0;
      const ins = incoming[id];
      layer[id] = ins.length ? Math.max(...ins.map((p) => depth(p, [...trail, id]))) + 1 : 0;
      return layer[id];
    };
    base.forEach((n) => depth(n.id, []));
    const columns: (typeof base)[] = [];
    base.forEach((n) => { (columns[layer[n.id]] ||= []).push(n); });
    const ROW = 150; const GAP = 110;
    const tallest = Math.max(...columns.filter(Boolean).map((c) => c.length));
    h = Math.max(370, tallest * ROW + 130);
    nodes = []; let x = 30;
    columns.filter(Boolean).forEach((col) => {
      const colW = Math.max(...col.map((n) => n.w));
      col.forEach((n, i) => { nodes.push({ ...n, cx: x + colW / 2, cy: h / 2 + (i - (col.length - 1) / 2) * ROW }); });
      x += colW + GAP;
    });
    w = x - GAP + 60;
  }
  return { nodes, edges: design.edges, w: Math.max(w, 400), h };
}

function FlowCanvas({ design }: { design: WorkflowDesign }) {
  const flow = useMemo(() => layoutDesign(design), [design]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [sel, setSel] = useState<string | null>(null);
  useEffect(() => {
    const el = wrapRef.current; if (!el) return;
    const fit = () => setScale(Math.max(0.5, Math.min(1, (el.clientWidth - 32) / flow.w)));
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, [flow.w]);
  useEffect(() => setSel(null), [design]);
  const byId = Object.fromEntries(flow.nodes.map((n) => [n.id, n]));
  const selected = sel ? byId[sel] : null;
  const slotX = (n: Placed, i: number) => n.cx - (((n.tools?.length ?? 1) - 1) * 42) / 2 + i * 42;

  return (
    <div className="relative min-h-0 flex-1">
      <div ref={wrapRef} className="absolute inset-0 flex overflow-auto" style={{ backgroundColor: "#FAFAFA", backgroundImage: "radial-gradient(#D4D4D8 1.2px, transparent 1.2px)", backgroundSize: "16px 16px" }} onClick={() => setSel(null)}>
        <div className="relative m-auto shrink-0" style={{ width: flow.w * scale, height: flow.h * scale }}>
          <div className="absolute left-0 top-0 origin-top-left" style={{ width: flow.w, height: flow.h, transform: `scale(${scale})` }}>
            <svg width={flow.w} height={flow.h} className="absolute inset-0">
              {flow.edges.map(([a, b]) => {
                const from = byId[a]; const to = byId[b];
                const x1 = from.cx + from.w / 2; const y1 = from.cy;
                const x2 = to.cx - to.w / 2; const y2 = to.cy;
                const dx = Math.max(40, (x2 - x1) / 2);
                return (
                  <g key={`${a}-${b}`}>
                    <path d={`M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`} stroke="#BDBDC2" strokeWidth={2} fill="none" />
                    <circle cx={x1} cy={y1} r={4} fill="#6B6B72" />
                    <circle cx={x2} cy={y2} r={4} fill="#6B6B72" />
                  </g>
                );
              })}
            </svg>
            {flow.nodes.map((n) => {
              const Icon = iconFor(n.icon);
              const isSel = sel === n.id;
              return (
                <div key={n.id}>
                  <button onClick={(e) => { e.stopPropagation(); setSel(n.id); }} className="absolute flex items-center justify-center gap-2.5 transition hover:brightness-95" style={{ left: n.cx - n.w / 2, top: n.cy - n.h / 2, width: n.w, height: n.h, backgroundColor: "#EFEFF1", borderRadius: n.kind === "trigger" ? "32px 10px 10px 32px" : 12, boxShadow: isSel ? `0 0 0 2px ${ACCENT}` : "none", color: INK }}>
                    <Icon size={n.kind === "agent" ? 22 : 26} strokeWidth={1.6} />
                    {n.kind === "agent" && <span className="text-[13px] font-medium">{n.label}</span>}
                  </button>
                  {n.kind !== "agent" && (
                    <div className="pointer-events-none absolute text-center text-[12.5px] leading-tight" style={{ left: n.cx - 65, width: 130, top: n.cy + n.h / 2 + 10, color: "#2A2F3A" }}>{n.label}</div>
                  )}
                </div>
              );
            })}
            {flow.nodes.map((n) => (n.tools ?? []).map((t, i) => {
              const Icon = iconFor(t.icon);
              return (
                <span key={`${n.id}-${t.label}-${i}`} title={t.label} className="absolute flex h-6 w-6 items-center justify-center rounded" style={{ left: slotX(n, i) - 12, top: n.cy + n.h / 2 + 30, backgroundColor: "#EFEFF1", color: MUTED }}>
                  <Icon size={13} />
                </span>
              );
            }))}
          </div>
        </div>
      </div>
      {selected && (
        <div className="absolute bottom-4 left-4 max-w-[340px] rounded-lg bg-white p-4 shadow-lg" style={{ border: `1px solid ${LINE}` }}>
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-semibold" style={{ color: INK }}>{selected.label}</p>
            <button onClick={() => setSel(null)} aria-label="Close" style={{ color: MUTED }}><X size={14} /></button>
          </div>
          {selected.description && <p className="mt-1 text-[13px] leading-relaxed" style={{ color: MUTED }}>{selected.description}</p>}
        </div>
      )}
    </div>
  );
}

function PreviewPane({ design, onSetup }: { design: WorkflowDesign; onSetup: () => void }) {
  const facts: [string, string][] = [];
  if (design.schedule) facts.push(["Schedule", design.schedule]);
  if (typeof design.price === "number") facts.push(["Service fee", `KSh ${design.price.toLocaleString("en-KE")}`]);
  if (design.requires) facts.push(["Needs", design.requires]);
  const steps = [...layoutDesign(design).nodes].sort((a, b) => a.cx - b.cx || a.cy - b.cy).map((n) => n.label);
  return (
    <div className="flex-1 overflow-y-auto" style={{ backgroundColor: "#FAFAFA" }}>
      <div className="mx-auto max-w-[620px] px-6 py-10">
        <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: ACCENT }}>Automation</p>
        <h2 className="mt-1 text-2xl font-semibold" style={{ color: INK }}>{design.name}</h2>
        {design.summary && <p className="mt-2 text-sm leading-relaxed" style={{ color: MUTED }}>{design.summary}</p>}
        {facts.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-3">
            {facts.map(([k, v]) => (
              <div key={k} className="rounded-lg bg-white p-3.5" style={{ border: `1px solid ${LINE}` }}>
                <p className="text-xs" style={{ color: MUTED }}>{k}</p>
                <p className="mt-1 text-sm font-medium" style={{ color: INK }}>{v}</p>
              </div>
            ))}
          </div>
        )}
        <h3 className="mt-8 text-sm font-semibold" style={{ color: INK }}>What it does</h3>
        <ol className="mt-3 space-y-2">
          {steps.map((s, i) => (
            <li key={`${s}-${i}`} className="flex items-center gap-3 text-sm" style={{ color: "#2A2F3A" }}>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold" style={{ backgroundColor: "#E6EEE8", color: "#1E6B4F" }}>{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
        <button onClick={onSetup} className="mt-8 inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90" style={{ backgroundColor: "#0B5D43" }}>
          <CheckCircle2 size={15} /> Activate workflow
        </button>
      </div>
    </div>
  );
}

function WorkingIndicator({ since }: { since: number }) {
  const [now, setNow] = useState(Date.now());
  const [open, setOpen] = useState(false);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const secs = Math.max(1, Math.floor((now - since) / 1000));
  return (
    <div>
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-1.5 text-[13px]" style={{ color: MUTED }}>
        <ChevronRight size={14} className={`transition-transform ${open ? "rotate-90" : ""}`} />
        <span>Working for <strong className="font-semibold" style={{ color: "#334155" }}>{secs}s</strong></span>
      </button>
      {open && (
        <ul className="ml-1.5 mt-2 space-y-1 pl-3 text-[13px]" style={{ borderLeft: `2px solid ${LINE}`, color: MUTED }}>
          <li>Sent your request to Solora AI</li>
          <li>Waiting for the reply</li>
        </ul>
      )}
      <div className="mt-3 flex items-center gap-2 text-[13px]" style={{ color: MUTED }}>
        <span className="flex items-center gap-1">
          {[0, 1, 2].map((i) => <span key={i} className="h-1.5 w-1.5 animate-pulse rounded-full" style={{ backgroundColor: ACCENT, animationDelay: `${i * 0.2}s` }} />)}
        </span>
        Thinking…
      </div>
    </div>
  );
}

function RailBtn({ icon: Icon, label, onClick }: { icon: React.ElementType; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} title={label} aria-label={label} className="flex h-9 w-9 items-center justify-center rounded-md transition hover:bg-slate-100" style={{ color: "#475569" }}>
      <Icon size={17} />
    </button>
  );
}
type Pane = "preview" | "editor";

// ---------- Main SoloraWorkspace ----------
export default function SoloraWorkspace({
  userName = "Sam",
  onNavigate,
}: {
  userName?: string;
  onNavigate?: (page: string) => void;
}) {
  const displayName = userName.charAt(0).toUpperCase() + userName.slice(1).toLowerCase();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [pane, setPane] = useState<Pane>("editor");
  const [mobileChat, setMobileChat] = useState(true);
  const [view, setView] = useState<"home" | "chat" | "plugins">("home");
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const [pendingSince, setPendingSince] = useState<Record<string, number>>({});
  const [hydrated, setHydrated] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [chatInput, setChatInput] = useState("");
  const threadsRef = useRef<Thread[]>([]);
  const pendingRef = useRef<Set<string>>(new Set());
  const endRef = useRef<HTMLDivElement>(null);
  const homePromptRef = useRef<HTMLTextAreaElement>(null);
  const chatPromptRef = useRef<HTMLTextAreaElement>(null);
  threadsRef.current = threads;

  const scrollRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);
  const [showJump, setShowJump] = useState(false);

  const [notice, setNotice] = useState<string | null>(null);

  const active = threads.find((t) => t.id === activeId) ?? null;
  const pending = active ? pendingIds.includes(active.id) : false;
  const design = active ? latestDesign(active.messages) : null;
  const split = !!design;
  const activeSince = active ? pendingSince[active.id] : undefined;

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) setSidebarOpen(false);
    try {
      const saved = sessionStorage.getItem(THREADS_STORAGE_KEY);
      if (saved) {
        const parsed: Thread[] = JSON.parse(saved);
        setThreads(parsed.map((t) => ({ ...t, messages: t.messages.map((m) => ({ ...m, actions: normalizeActions(m.actions) })) })));
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try { sessionStorage.setItem(THREADS_STORAGE_KEY, JSON.stringify(threads)); } catch {}
  }, [threads, hydrated]);

  useEffect(() => {
    if (view === "chat" && stickRef.current) endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [threads, pendingIds, view, activeId]);

  function onChatScroll() {
    const el = scrollRef.current; if (!el) return;
    const far = el.scrollHeight - el.scrollTop - el.clientHeight > 120;
    stickRef.current = !far;
    setShowJump(far);
  }

  function patchThread(id: string, fn: (t: Thread) => Thread) {
    setThreads((ts) => ts.map((t) => (t.id === id ? fn(t) : t)));
  }

  async function send(text: string, threadId: string) {
    const trimmed = text.trim();
    if (!trimmed || pendingRef.current.has(threadId)) return;
    pendingRef.current.add(threadId);
    stickRef.current = true;
    const startedAt = Date.now();
    const elapsed = () => Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    setPendingIds((p) => [...p, threadId]);
    setPendingSince((p) => ({ ...p, [threadId]: startedAt }));
    patchThread(threadId, (t) => ({ ...t, messages: [...t.messages, { id: uid(), role: "user", text: trimmed }] }));

    try {
      let sessionId = threadsRef.current.find((t) => t.id === threadId)?.sessionId ?? null;
      if (!sessionId) {
        sessionId = (await createGuestSession()).sessionId;
        const sid = sessionId;
        patchThread(threadId, (t) => ({ ...t, sessionId: sid }));
      }
      const result = await askAgent(trimmed, sessionId);
      if (result.newSessionId) {
        const sid = result.newSessionId;
        patchThread(threadId, (t) => ({ ...t, sessionId: sid }));
      }
      patchThread(threadId, (t) => ({
        ...t,
        messages: [...t.messages, {
          id: uid(), role: "assistant", text: result.reply.text,
          actions: result.reply.actions, emails: result.reply.emails,
          options: result.reply.options, workflow: result.reply.workflow, seconds: elapsed(),
        }],
      }));
    } catch (error) {
      console.error("[Solora AI] Request failed:", error);
      const msg = error instanceof Error ? error.message : "An unexpected error occurred.";
      patchThread(threadId, (t) => ({
        ...t,
        messages: [...t.messages, { id: uid(), role: "assistant", text: `I'm having trouble connecting to Solora right now. ${msg} Please try again.`, seconds: elapsed() }],
      }));
    } finally {
      pendingRef.current.delete(threadId);
      setPendingIds((p) => p.filter((id) => id !== threadId));
      setPendingSince((p) => { const { [threadId]: _gone, ...rest } = p; return rest; });
    }
  }

  function warnIfFilesDropped(payload?: PromptSubmit) {
    if (payload && payload.files.length > 0) setNotice("File uploads aren't supported by Solora yet, so your message was sent without the attachments.");
  }

  function startChat(text: string, payload?: PromptSubmit) {
    const t = text.trim(); if (!t) return;
    const id = uid();
    setThreads((ts) => [{ id, title: threadTitle(t), sessionId: null, messages: [] }, ...ts]);
    setActiveId(id);
    setView("chat");
    setSidebarOpen(false);
    setMobileChat(true);
    setPane("editor");
    setPrompt("");
    warnIfFilesDropped(payload);
    send(t, id);
  }

  function submitChatInput(payload?: PromptSubmit) {
    if (!active || pending || !chatInput.trim()) return;
    const text = chatInput;
    setChatInput("");
    warnIfFilesDropped(payload);
    send(text, active.id);
  }

  function goHome() {
    setView("home");
    setActiveId(null);
    if (typeof window !== "undefined" && window.innerWidth >= 768) setSidebarOpen(true);
    setTimeout(() => homePromptRef.current?.focus(), 50);
  }

  function openThread(id: string) {
    stickRef.current = true;
    setShowJump(false);
    setActiveId(id);
    setView("chat");
    setSidebarOpen(false);
    setMobileChat(true);
  }

  function deleteThread(id: string) {
    setThreads((ts) => ts.filter((t) => t.id !== id));
    if (id === activeId) goHome();
  }

  function runAction(action: ChatAction) {
    if (action.kind === "prompt") { if (active) send(action.prompt, active.id); return; }
    const to = action.to;
    if (to === "Workflows" || to === "/workflows") { goHome(); return; }
    if (to.startsWith("/plugins")) { openPlugins(); return; }
    if (onNavigate) onNavigate(to);
    else setNotice(`Open ${to} from the TaxFlow menu.`);
  }

  function openPlugins() {
    setView("plugins");
    setActiveId(null);
    if (typeof window !== "undefined" && window.innerWidth < 768) setSidebarOpen(false);
  }

  const recent = threads.filter((t) => t.messages.length > 0 && t.title.toLowerCase().includes(search.trim().toLowerCase()));

  const navItems = [
    { label: "Templates", icon: Bookmark, active: false, onClick: () => { goHome(); setTimeout(() => document.getElementById("solora-templates")?.scrollIntoView({ behavior: "smooth", block: "center" }), 60); } },
    { label: "My workflows", icon: WorkflowIcon, active: false, onClick: () => { goHome(); setTimeout(() => document.getElementById("solora-workflows")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60); } },
    { label: "Plugins", icon: Plug, active: view === "plugins", onClick: openPlugins },
  ];

  return (
    <div className="flex min-h-0 flex-1" style={{ backgroundColor: PAGE_BG }}>
      {sidebarOpen && <div className="fixed inset-0 z-10 bg-black/30 md:hidden" onClick={() => setSidebarOpen(false)} />}

      {sidebarOpen ? (
        <aside className="fixed inset-y-0 left-0 z-20 flex w-[260px] shrink-0 flex-col bg-white md:static" style={{ borderRight: `1px solid ${LINE}` }}>
          <div className="flex items-center justify-between px-3 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-sm font-bold text-white" style={{ backgroundColor: "#0B5D43" }}>{userName.charAt(0).toUpperCase()}</span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-semibold" style={{ color: INK }}>{userName}&apos;s Workspace</p>
                <p className="text-xs" style={{ color: MUTED }}>TaxFlow</p>
              </div>
            </div>
            <button onClick={() => setSidebarOpen(false)} aria-label="Collapse sidebar" className="rounded p-1.5 transition hover:bg-slate-100" style={{ color: MUTED }}>
              <PanelLeftClose size={17} />
            </button>
          </div>

          <div className="px-3">
            <button onClick={goHome} className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition hover:bg-slate-100" style={{ color: INK }}>
              <Plus size={16} /> New
            </button>
            {searchOpen ? (
              <div className="mt-0.5 flex items-center gap-2.5 rounded-md px-2.5 py-2" style={{ border: `1px solid ${LINE}` }}>
                <SearchIcon size={16} style={{ color: MUTED }} />
                <input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} onBlur={() => { if (!search) setSearchOpen(false); }} placeholder="Search chats" className="w-full bg-transparent text-sm outline-none placeholder:text-[#94A3B8]" style={{ color: INK }} />
              </div>
            ) : (
              <button onClick={() => setSearchOpen(true)} className="mt-0.5 flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition hover:bg-slate-100" style={{ color: INK }}>
                <SearchIcon size={16} /> Search
              </button>
            )}
          </div>

          <nav className="mt-3 space-y-0.5 px-3">
            {navItems.map((n) => {
              const Icon = n.icon;
              return (
                <button key={n.label} onClick={n.onClick} className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm transition ${n.active ? "bg-slate-100 font-medium" : "hover:bg-slate-50"}`} style={{ color: INK }}>
                  <Icon size={16} style={{ color: MUTED }} /> {n.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-5 min-h-0 flex-1 overflow-y-auto px-3">
            <p className="px-2.5 pb-1.5 text-[11px] font-semibold tracking-wide" style={{ color: MUTED }}>Recent chats</p>
            {recent.length === 0 ? (
              <p className="px-2.5 text-[13px]" style={{ color: MUTED }}>{search ? "No chats match your search." : "Your conversations will appear here."}</p>
            ) : (
              <ul className="space-y-0.5">
                {recent.map((th) => {
                  const isActive = view === "chat" && th.id === activeId;
                  return (
                    <li key={th.id} className="group relative">
                      <button onClick={() => openThread(th.id)} className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 pr-8 text-left text-[13px] transition ${isActive ? "bg-slate-100 font-medium" : "hover:bg-slate-50"}`} style={{ color: INK }}>
                        <MessageSquare size={14} className="shrink-0" style={{ color: MUTED }} />
                        <span className="truncate">{th.title}</span>
                      </button>
                      <button onClick={() => deleteThread(th.id)} aria-label={`Delete ${th.title}`} className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1 opacity-0 transition hover:bg-slate-200 group-hover:opacity-100 focus:opacity-100" style={{ color: MUTED }}>
                        <Trash2 size={13} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>
      ) : (
        <aside className="flex w-[52px] shrink-0 flex-col items-center gap-1 bg-white py-3" style={{ borderRight: `1px solid ${LINE}` }}>
          <span className="mb-2 flex h-8 w-8 items-center justify-center rounded-md" style={{ backgroundColor: INK }}><WorkflowIcon size={16} className="text-white" /></span>
          <RailBtn icon={PanelLeftOpen} label="Expand sidebar" onClick={() => setSidebarOpen(true)} />
          <RailBtn icon={SquarePen} label="New" onClick={goHome} />
          <RailBtn icon={SearchIcon} label="Search" onClick={() => { setSidebarOpen(true); setSearchOpen(true); }} />
          <div className="my-2 h-px w-6" style={{ backgroundColor: LINE }} />
          <RailBtn icon={Bookmark} label="Templates" onClick={navItems[0].onClick} />
          <RailBtn icon={FolderOpen} label="My workflows" onClick={navItems[1].onClick} />
          <RailBtn icon={Plug} label="Plugins" onClick={openPlugins} />
          <div className="flex-1" />
          <span className="mt-1 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white" style={{ backgroundColor: "#0B5D43" }}>{userName.charAt(0).toUpperCase()}</span>
        </aside>
      )}

      <main className="relative flex min-w-0 flex-1 flex-col">
        {notice && (
          <div className="mx-auto mt-3 flex w-full max-w-[700px] shrink-0 items-center justify-between gap-3 rounded-md px-4 py-3 text-sm" style={{ backgroundColor: "#EEF3EF", border: "1px solid #D5E2D8", color: "#1E4D36" }}>
            <span className="flex items-center gap-2"><CheckCircle2 size={16} className="shrink-0" />{notice}</span>
            <button onClick={() => setNotice(null)} aria-label="Dismiss"><X size={15} /></button>
          </div>
        )}

        {view === "plugins" && <PluginsPage />}

        {view === "chat" && active && (
          <div className="flex min-h-0 flex-1 flex-col">
            <header className="flex items-center justify-between gap-3 bg-white px-4 py-2.5" style={{ borderBottom: `1px solid ${LINE}` }}>
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="truncate text-sm font-semibold" style={{ color: INK }}>{active.title}</span>
                <span className="flex shrink-0 items-center gap-1.5 text-[13px]" style={{ color: pending ? MUTED : ACCENT }}>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: pending ? "#F59E0B" : ACCENT }} />
                  {pending ? "Working" : "Ready"}
                </span>
              </div>
              <div className={`${split ? "flex" : "hidden"} items-center gap-0.5 rounded-lg p-1`} style={{ backgroundColor: "#F1F3F5" }}>
                <button onClick={() => setMobileChat(true)} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition lg:hidden ${mobileChat ? "bg-white shadow-sm" : ""}`} style={{ color: mobileChat ? INK : MUTED }}>
                  <MessageSquare size={14} /> Chat
                </button>
                {([["preview", "Preview", Monitor], ["editor", "Editor", WorkflowIcon]] as [Pane, string, React.ElementType][]).map(([id, label, Icon]) => {
                  const on = pane === id && !mobileChat;
                  const onLg = pane === id;
                  return (
                    <button key={id} onClick={() => { setPane(id); setMobileChat(false); }} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition ${on ? "bg-white shadow-sm" : onLg ? "lg:bg-white lg:shadow-sm" : ""}`} style={{ color: onLg ? INK : MUTED }}>
                      <Icon size={14} /> {label}
                    </button>
                  );
                })}
              </div>
              <div className="flex min-w-0 shrink-0 items-center justify-end">
                {design && (
                  <button onClick={() => onNavigate?.("Workflows")} className="hidden items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-semibold text-white transition hover:opacity-90 sm:inline-flex" style={{ backgroundColor: "#0B5D43" }}>
                    <CheckCircle2 size={14} /> Activate workflow
                  </button>
                )}
              </div>
            </header>

            <div className="flex min-h-0 flex-1">
              <section className={`${split ? `${mobileChat ? "flex" : "hidden"} lg:flex lg:w-[400px] lg:shrink-0` : "flex"} min-h-0 w-full flex-col bg-white`} style={split ? { borderRight: `1px solid ${LINE}` } : undefined}>
                <div className="relative min-h-0 flex-1">
                  <div ref={scrollRef} onScroll={onChatScroll} className="h-full overflow-y-auto">
                    <div className={`space-y-7 px-4 py-6 ${split ? "" : "mx-auto w-full max-w-[780px]"}`}>
                      {active.messages.map((m) =>
                        m.role === "user" ? (
                          <div key={m.id} className="flex justify-end">
                            <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-[16px] leading-relaxed" style={{ backgroundColor: "#F1F3F5", color: INK }}>{m.text}</div>
                          </div>
                        ) : (
                          <div key={m.id}>
                            {m.seconds && <p className="mb-3 text-[13px]" style={{ color: MUTED }}>Worked for <strong className="font-semibold" style={{ color: "#334155" }}>{m.seconds}s</strong></p>}
                            <MarkdownText text={m.text} />
                            {m.emails && m.emails.length > 0 && <EmailCards emails={m.emails} />}
                            {m.options && <OptionsPicker options={m.options} onPick={(value) => send(value, active.id)} />}
                            {m.actions && m.actions.length > 0 && (
                              <div className="mt-4 flex flex-wrap gap-2">
                                {m.actions.map((a) => (
                                  <button key={a.id} onClick={() => runAction(a)} disabled={a.kind === "prompt" && pending} className="inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-[14px] font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50" style={{ backgroundColor: INK }}>
                                    {a.label} {a.kind === "navigate" && <ArrowRight size={14} />}
                                  </button>
                                ))}
                              </div>
                            )}
                            <div className="mt-3 flex items-center"><CopyButton text={m.text} label="Copy reply" /></div>
                          </div>
                        )
                      )}
                      {pending && activeSince && <WorkingIndicator since={activeSince} />}
                      <div ref={endRef} />
                    </div>
                  </div>
                  {showJump && (
                    <button onClick={() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })} aria-label="Scroll to bottom" className="absolute bottom-3 left-1/2 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full bg-white shadow-md transition hover:bg-slate-50" style={{ border: `1px solid ${BORDER}`, color: INK }}>
                      <ArrowDown size={17} />
                    </button>
                  )}
                </div>

                <div className={`px-3 pb-3 pt-1 ${split ? "" : "mx-auto w-full max-w-[780px]"}`}>
                  <PromptBox value={chatInput} onChange={setChatInput} onSubmit={submitChatInput} disabled={pending} placeholder="Ask Solora AI…" inputRef={chatPromptRef} />
                  <p className="mt-2 text-center text-[11px]" style={{ color: MUTED }}>Solora AI can make mistakes. Check important details.</p>
                </div>
              </section>

              <section className={`${split ? `${mobileChat ? "hidden" : "flex"} lg:flex` : "hidden"} min-h-0 min-w-0 flex-1 flex-col`}>
                {!design ? null : pane === "editor" ? <FlowCanvas design={design} /> : <PreviewPane design={design} onSetup={() => onNavigate?.("Workflows")} />}
              </section>
            </div>
          </div>
        )}

        {view === "home" && (
          <div className="flex-1 overflow-y-auto">
            <div className="mx-auto max-w-[1000px] space-y-14 px-6 pb-16">
              <section className="px-1 pt-24">
                <div className="mx-auto max-w-[700px]">
                  <h1 aria-label={`What do you want to automate ${displayName}?`} className="text-center text-[34px] font-medium leading-tight tracking-[-0.015em] sm:text-[44px]" style={{ color: INK }}>
                    <TypingHeadline name={displayName} />
                  </h1>
                  <div className="mt-9">
                    <PromptBox value={prompt} onChange={setPrompt} onSubmit={(p) => startChat(prompt, p)} placeholder="Ask Solora AI to set up a tax automation…" rows={2} inputRef={homePromptRef} />
                  </div>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {QUICK_PROMPTS.map((q) => (
                      <button key={q} onClick={() => startChat(q)} className="rounded-full bg-white px-3.5 py-1.5 text-[13px] transition hover:bg-slate-50" style={{ border: `1px solid ${BORDER}`, color: "#475569" }}>{q}</button>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
