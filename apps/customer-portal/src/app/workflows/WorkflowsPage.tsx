"use client";

import { useState, useEffect, useRef, useMemo, useId } from "react";
import { useProfileGate } from "../../components/ProfileGate";
import { MarkdownText, CopyButton } from "../../components/ChatMarkdown";
import PluginsPage from "../../components/PluginsPage";
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Bookmark,
  Calculator,
  Calendar,
  Database,
  GitBranch,
  Globe,
  Monitor,
  Paperclip,
  SquarePen,
  Building,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CreditCard,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Landmark,
  Loader2,
  Lock,
  Mail,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Plug,
  Plus,
  Search as SearchIcon,
  Smartphone,
  Trash2,
  User,
  Workflow as WorkflowIcon,
  X,
} from "lucide-react";

// --------------------------------------------------
// Types and static data
// --------------------------------------------------

type WfStatus = "active" | "draft" | "attention";
type Tab = "all" | "active" | "drafts";

type WorkflowItem = {
  id: string;
  templateId: string;
  name: string;
  pin: string | null;
  frequency: string;
  status: WfStatus;
  note?: string;
  lastRun: string;
  nextRun: string;
};

const TEMPLATES = [
  { id: "nil", name: "Automate Nil Returns", service: "Nil Returns", price: 200, schedule: "Monthly · due by the 20th", obligation: "Nil Returns" },
  { id: "tot", name: "Automate Turnover Tax", service: "Turnover Tax", price: 300, schedule: "Monthly · due by the 20th", obligation: "Turnover Tax" },
  { id: "paye", name: "Automate PAYE", service: "PAYE", price: 400, schedule: "Monthly · due by the 9th", obligation: "PAYE" },
  { id: "vat", name: "Automate VAT", service: "VAT", price: 600, schedule: "Monthly · due by the 20th", obligation: "VAT" },
  { id: "itr", name: "Automate Income Tax", service: "Income Tax", price: 250, schedule: "Annual · due by 30 June", obligation: "Income Tax" },
  { id: "mri", name: "Automate Rental Income", service: "Rental Income", price: 250, schedule: "Monthly · due by the 20th", obligation: "Rental Income" },
  { id: "wht", name: "Automate Withholding Tax", service: "Withholding Tax", price: 350, schedule: "Monthly · due by the 20th", obligation: "Withholding Tax" },
  { id: "cit", name: "Automate Corporation Tax", service: "Corporation Tax", price: 700, schedule: "Quarterly · due on the 20th", obligation: "Corporation Tax" },
];

const INTEGRATIONS: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  itax: { label: "KRA iTax", icon: Landmark, color: "text-blue-700" },
  email: { label: "Email", icon: Mail, color: "text-slate-600" },
  docs: { label: "Documents", icon: FileText, color: "text-sky-600" },
  drive: { label: "Drive", icon: FolderOpen, color: "text-amber-600" },
  sheets: { label: "Sheets", icon: FileSpreadsheet, color: "text-green-600" },
};

const GALLERY = [
  { id: "g1", templateId: "nil", headline: "File monthly nil returns and email the receipt", band: "#CDDACA", integrations: ["email", "docs", "itax"] },
  { id: "g3", templateId: "tot", headline: "Work out turnover tax from your sales and file it", band: "#CBD9E3", integrations: ["sheets", "docs", "itax"] },
  { id: "g5", templateId: "paye", headline: "Prepare PAYE from your payroll sheet and file it", band: "#E8DBBB", integrations: ["sheets", "docs", "itax"] },
  { id: "g7", templateId: "vat", headline: "Prepare VAT from sales and purchases and submit", band: "#E7C5C8", integrations: ["sheets", "drive", "itax"] },
  { id: "g9", templateId: "itr", headline: "Gather income documents and file your annual return", band: "#D9CFE4", integrations: ["docs", "drive", "itax"] },
  { id: "g11", templateId: "mri", headline: "Calculate rental income tax from your rent records", band: "#C8DDD8", integrations: ["sheets", "docs", "itax"] },
  { id: "g13", templateId: "wht", headline: "Work out withholding tax on supplier payments", band: "#EBD3C0", integrations: ["sheets", "docs", "itax"] },
  { id: "g15", templateId: "cit", headline: "Calculate quarterly corporation tax instalments", band: "#CFD4E7", integrations: ["sheets", "docs", "itax"] },
];

const initialWorkflows: WorkflowItem[] = [];

const statusMeta: Record<WfStatus, { label: string; cls: string }> = {
  active: { label: "Active", cls: "bg-emerald-50 text-emerald-700" },
  draft: { label: "Setup required", cls: "bg-amber-100 text-amber-700" },
  attention: { label: "Needs attention", cls: "bg-red-50 text-red-700" },
};

const PIN_FORMAT = /^[AP]\d{9}[A-Z]$/;
const maskPin = (pin: string) => `${pin.slice(0, 3)}•••••••${pin.slice(-1)}`;
const money = (n: number) => `KSh ${n.toLocaleString("en-KE")}`;

const INK = "#0B1B36";
const PAGE_BG = "#F8FAFC";
const LINE = "#E2E8F0";
const MUTED = "#64748B";
const BORDER = "#CBD5E1";
const ACCENT = "#0E8A63"; 
const ACCENT_SOFT = "#A9D3C4"; 

const QUICK_PROMPTS = [
  "File my monthly nil returns",
  "Automate rental income tax",
  "Calculate VAT from my sales",
];

// --------------------------------------------------
// Solora AI backend 
// --------------------------------------------------

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_SOLARA_API_URL || "https://xecoflow-2gen.onrender.com"
).replace(/\/+$/, "");

const THREADS_STORAGE_KEY = "solora_workspace_threads";

// Buttons the backend can attach to a reply.
//  - "navigate": go to an app page / internal route
//  - "prompt":   send `prompt` back to the chat as if the user typed it
type ChatAction =
  | { id: string; label: string; kind: "navigate"; to: string }
  | { id: string; label: string; kind: "prompt"; prompt: string };

type StructuredEmail = {
  id: string;
  sender: string;
  email: string;
  subject: string;
  date: string;
  snippet: string;
  isLatest?: boolean;
};

type StructuredOptions = {
  question: string;
  choices: { id: string; label: string; value: string }[];
};

type Msg = {
  id: string;
  role: "user" | "assistant";
  text: string;
  actions?: ChatAction[];
  emails?: StructuredEmail[];
  options?: StructuredOptions;
  seconds?: number;
  workflow?: WorkflowDesign;
};

type Thread = {
  id: string;
  title: string;
  sessionId: string | null; 
  messages: Msg[];
};

type AgentReply = {
  text: string;
  actions?: ChatAction[];
  emails?: StructuredEmail[];
  options?: StructuredOptions;
  agent?: string;
  model?: string;
  workflow?: WorkflowDesign;
};

interface ApiResponse<T = any> {
  success?: boolean;
  message?: string;
  error?: { message?: string; code?: string } | string;
  data?: T;
}

interface GuestSession {
  sessionId: string;
  expiresIn: number;
}

// Accepts the new backend shape ({ kind, to | prompt }) and the legacy one
// ({ label, page }), and drops anything malformed or unsafe.
function normalizeActions(raw: unknown): ChatAction[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: ChatAction[] = [];
  raw.forEach((a: any, i: number) => {
    if (!a || typeof a.label !== "string") return;
    const id = typeof a.id === "string" ? a.id : `action_${i}`;
    if (a.kind === "prompt" && typeof a.prompt === "string") {
      out.push({ id, label: a.label, kind: "prompt", prompt: a.prompt });
    } else if (a.kind === "navigate" && typeof a.to === "string" && !a.to.startsWith("//")) {
      out.push({ id, label: a.label, kind: "navigate", to: a.to });
    } else if (typeof a.page === "string") {
      out.push({ id, label: a.label, kind: "navigate", to: a.page }); // legacy
    }
  });
  return out.length ? out : undefined;
}

function normalizeEmails(raw: unknown): StructuredEmail[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  return raw
    .filter((e: any) => e && typeof e === "object" && typeof e.id === "string")
    .map((e: any) => ({
      id: e.id,
      sender: str(e.sender) || str(e.email) || "Unknown sender",
      email: str(e.email),
      subject: str(e.subject) || "(no subject)",
      date: str(e.date),
      snippet: str(e.snippet),
      isLatest: e.isLatest === true,
    }));
}

function normalizeOptions(raw: any): StructuredOptions | undefined {
  if (!raw || typeof raw.question !== "string" || !Array.isArray(raw.choices)) return undefined;
  const choices = raw.choices
    .filter((c: any) => c && typeof c.label === "string")
    .map((c: any, i: number) => ({
      id: typeof c.id === "string" ? c.id : `choice_${i}`,
      label: c.label,
      value: typeof c.value === "string" ? c.value : c.label,
    }));
  return choices.length >= 2 ? { question: raw.question, choices } : undefined;
}

async function readApiResponse<T>(response: Response): Promise<ApiResponse<T>> {
  try {
    return await response.json();
  } catch {
    throw new Error(`The backend returned an invalid response (HTTP ${response.status}).`);
  }
}

function getErrorMessage(result: ApiResponse): string {
  if (typeof result.error === "string") return result.error;
  return result.error?.message || result.message || "Solora could not process your request.";
}

async function createGuestSession(): Promise<GuestSession> {
  const response = await fetch(`${API_BASE_URL}/api/guest/session`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ clientId: "solora-web", userAgent: "browser" }),
  });
  const result = await readApiResponse<GuestSession>(response);
  if (!response.ok || !result.success || !result.data?.sessionId) {
    throw new Error(getErrorMessage(result));
  }
  return result.data;
}

// Uses /api/guest/chat and passes the taxflowUserId
async function sendChatMessage(message: string, sessionId: string): Promise<AgentReply> {
  let taxflowUserId: number | undefined;
  try {
    const storedId = localStorage.getItem("taxflow_user_id");
    if (storedId) taxflowUserId = parseInt(storedId, 10);
  } catch {}

  const response = await fetch(`${API_BASE_URL}/api/guest/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ 
      sessionId, 
      message,
      taxflowUserId 
    }),
  });

  const result = await readApiResponse<{
    sessionId?: string;
    message?: string;
    responseType?: "text" | "structured";
    agent?: string;
    model?: string;
    provider?: string;
    emails?: unknown;
    options?: unknown;
    actions?: unknown;
    workflow?: unknown;
  }>(response);

  if (!response.ok || !result.success) {
    const error = new Error(getErrorMessage(result));
    (error as Error & { status?: number }).status = response.status;
    throw error;
  }
  if (!result.data?.message) {
    throw new Error("Solora returned a successful response without a message.");
  }
  return {
    text: result.data.message,
    agent: result.data.agent,
    model: result.data.model,
    actions: normalizeActions(result.data.actions),
    emails: normalizeEmails(result.data.emails),
    options: normalizeOptions(result.data.options),
    workflow: parseDesign(result.data.workflow),
  };
}

async function askAgent(message: string, sessionId: string): Promise<{ reply: AgentReply; newSessionId?: string }> {
  try {
    return { reply: await sendChatMessage(message, sessionId) };
  } catch (error) {
    const status = (error as Error & { status?: number }).status;
    if (status !== 404) throw error;
    console.warn("[Solora] Guest session expired. Creating a replacement session.");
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

// --------------------------------------------------
// Typing headline
// --------------------------------------------------

function TypingHeadline({ name }: { name: string }) {
  const full = `What do you want to automate ${name}?`;
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(0);
    const t = setInterval(() => {
      setCount((c) => {
        if (c >= full.length) {
          clearInterval(t);
          return c;
        }
        return c + 1;
      });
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
        <span
          className={`ml-0.5 inline-block h-[0.85em] w-[3px] align-[-0.08em] ${done ? "animate-pulse" : ""}`}
          style={{ backgroundColor: INK }}
        />
      </span>
    </span>
  );
}

// --------------------------------------------------
// Prompt box (ChatGPT-style: "+" menu, attachments, auto-grow, send)
// --------------------------------------------------

type ToolId = "web" | "gmail" | "calendar";

type PromptSubmit = { files: File[]; tools: ToolId[] };

const MAX_FILES = 5;
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB per file
const LINE_PX = 24; // matches leading-6
const MAX_TEXTAREA_PX = 200; // auto-grow stops here, then it scrolls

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

  // Object URLs must be revoked or they leak for the life of the page.
  useEffect(() => {
    if (!isImage) return;
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file, isImage]);

  return (
    <div
      className="group flex max-w-[220px] items-center gap-2 rounded-xl bg-white py-1.5 pl-1.5 pr-1 shadow-sm"
      style={{ border: `1px solid ${LINE}` }}
    >
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg"
        style={{ backgroundColor: "#F1F5F9", color: MUTED }}
      >
        {isImage && src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" className="h-full w-full object-cover" />
        ) : (
          <FileText size={17} />
        )}
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block truncate text-[12.5px] font-medium" style={{ color: INK }}>
          {file.name}
        </span>
        <span className="block text-[11px]" style={{ color: MUTED }}>
          {formatBytes(file.size)}
        </span>
      </span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${file.name}`}
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition hover:bg-slate-100"
        style={{ color: MUTED }}
      >
        <X size={13} />
      </button>
    </div>
  );
}

function PromptBox({
  value,
  onChange,
  onSubmit,
  disabled,
  placeholder,
  rows = 1,
  inputRef,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: (payload?: PromptSubmit) => void;
  disabled?: boolean;
  placeholder: string;
  /** Minimum visible rows. The box still auto-grows up to MAX_TEXTAREA_PX. */
  rows?: number;
  inputRef?: React.RefObject<HTMLTextAreaElement | null>;
}) {
  const innerRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const menuWrapRef = useRef<HTMLDivElement>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [tools, setTools] = useState<ToolId[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Keep our own ref AND the parent's ref pointed at the same textarea.
  const setRefs = (el: HTMLTextAreaElement | null) => {
    innerRef.current = el;
    if (inputRef) (inputRef as React.MutableRefObject<HTMLTextAreaElement | null>).current = el;
  };

  // Auto-grow: reset to "auto" so it can also shrink, then fit to content.
  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    el.style.height = "auto";
    const next = Math.min(el.scrollHeight, MAX_TEXTAREA_PX);
    el.style.height = `${next}px`;
    el.style.overflowY = el.scrollHeight > MAX_TEXTAREA_PX ? "auto" : "hidden";
  }, [value, rows]);

  // Close the "+" menu on outside click or Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!menuWrapRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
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

    if (tooBig.length > 0) {
      setError(`${tooBig[0].name} is larger than ${MAX_FILE_BYTES / (1024 * 1024)} MB.`);
    }
  }

  function onFilesPicked(e: React.ChangeEvent<HTMLInputElement>) {
    addFiles(Array.from(e.target.files ?? []));
    e.target.value = ""; // lets the user pick the same file again after removing it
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
    setFiles([]); // attachments belong to one message; tools stay on until removed
    setError(null);
  }

  const hasChips = files.length > 0 || tools.length > 0;

  return (
    <div className="relative">
      <div
        className="rounded-[26px] bg-[#FCFCFC] shadow-[0_2px_12px_rgba(11,27,54,0.06)] transition-shadow focus-within:shadow-[0_4px_20px_rgba(11,27,54,0.10)]"
        style={{ border: `1px solid ${BORDER}` }}
      >
        {/* Attachment + tool chips */}
        {hasChips && (
          <div className="flex flex-wrap gap-2 px-3 pt-3">
            {files.map((f) => (
              <AttachmentChip
                key={fileKey(f)}
                file={f}
                onRemove={() => setFiles((prev) => prev.filter((x) => fileKey(x) !== fileKey(f)))}
              />
            ))}
            {tools.map((id) => {
              const { label, icon: Icon } = TOOL_META[id];
              return (
                <span
                  key={id}
                  className="inline-flex items-center gap-1.5 rounded-full py-1.5 pl-3 pr-1.5 text-[12.5px] font-medium"
                  style={{ backgroundColor: "#E6EEE8", color: "#1E6B4F" }}
                >
                  <Icon size={13} />
                  {label}
                  <button
                    type="button"
                    onClick={() => setTools((prev) => prev.filter((t) => t !== id))}
                    aria-label={`Remove ${label}`}
                    className="flex h-5 w-5 items-center justify-center rounded-full transition hover:bg-black/10"
                  >
                    <X size={12} />
                  </button>
                </span>
              );
            })}
          </div>
        )}

        <div className="flex items-end gap-1.5 p-2.5">
          {/* "+" button and its pop-up menu */}
          <div ref={menuWrapRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Add attachments and tools"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-slate-100"
              style={{ border: `1px solid ${LINE}`, color: INK }}
            >
              <Plus size={18} className={`transition-transform duration-200 ${menuOpen ? "rotate-45" : ""}`} />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute bottom-full left-0 z-30 mb-2 w-[290px] origin-bottom-left rounded-2xl bg-white p-1.5 shadow-[0_8px_30px_rgba(11,27,54,0.16)] animate-in fade-in zoom-in-95 duration-150"
                style={{ border: `1px solid ${LINE}` }}
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    fileInputRef.current?.click();
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-100"
                >
                  <Paperclip size={18} style={{ color: "#475569" }} />
                  <span className="text-[14px] font-medium" style={{ color: INK }}>
                    Add photos &amp; files
                  </span>
                </button>

                <div className="mx-2 my-1 h-px" style={{ backgroundColor: LINE }} />

                {(Object.keys(TOOL_META) as ToolId[]).map((id) => {
                  const { label, hint, icon: Icon } = TOOL_META[id];
                  const on = tools.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      role="menuitemcheckbox"
                      aria-checked={on}
                      onClick={() => toggleTool(id)}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-100"
                    >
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

            {/* Hidden native file picker, opened by "Add photos & files" */}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={ACCEPTED_FILES}
              onChange={onFilesPicked}
              className="hidden"
              tabIndex={-1}
            />
          </div>

          {/* Auto-growing, borderless textarea */}
          <textarea
            ref={setRefs}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              // Don't submit while an IME (e.g. Japanese/Chinese) is composing.
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit();
              }
            }}
            onPaste={(e) => {
              const pasted = Array.from(e.clipboardData.files);
              if (pasted.length > 0) {
                e.preventDefault();
                addFiles(pasted);
              }
            }}
            rows={1}
            placeholder={placeholder}
            style={{ minHeight: rows * LINE_PX + 12 }}
            className="min-w-0 flex-1 resize-none bg-transparent px-2 py-1.5 text-[15px] leading-6 text-slate-800 outline-none placeholder:text-[#94A3B8]"
          />

          {/* Send button: gray when empty, black when there is text */}
          <button
            type="button"
            onClick={submit}
            disabled={!canSend}
            aria-label="Send"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition disabled:cursor-not-allowed"
            style={
              canSend
                ? { backgroundColor: INK, color: "#FFFFFF" }
                : { backgroundColor: "#E2E8F0", color: "#94A3B8" }
            }
          >
            {disabled ? <Loader2 size={16} className="animate-spin" /> : <ArrowUp size={17} strokeWidth={2.4} />}
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-1.5 px-3 text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

// --------------------------------------------------
// Structured reply widgets (email cards, option picker)
// --------------------------------------------------

function EmailCards({ emails }: { emails: StructuredEmail[] }) {
  if (emails.length === 0) return null;
  return (
    <ul className="mt-4 space-y-2.5">
      {emails.map((e) => (
        <li
          key={e.id}
          className="rounded-2xl bg-white p-3.5 shadow-[0_1px_3px_rgba(11,27,54,0.05)]"
          style={{ border: `1px solid ${LINE}` }}
        >
          <div className="flex items-start gap-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
              style={{ backgroundColor: "#E6EEE8", color: "#1E6B4F" }}
              aria-hidden
            >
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
                {e.isLatest && (
                  <span
                    className="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
                    style={{ backgroundColor: "#E6EEE8", color: "#1E6B4F" }}
                  >
                    Latest
                  </span>
                )}
              </p>
              {e.snippet && (
                <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug" style={{ color: MUTED }}>{e.snippet}</p>
              )}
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
            <label
              key={c.id}
              className={`flex cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] transition ${sent ? "cursor-default opacity-60" : "hover:bg-slate-50"}`}
              style={{ border: `1px solid ${on ? INK : LINE}`, color: INK }}
            >
              <input
                type="radio"
                name={name}
                checked={on}
                disabled={sent}
                onChange={() => setSelected(c.id)}
                className="h-4 w-4 accent-[#0B1B36]"
              />
              {c.label}
            </label>
          );
        })}
      </div>
      <button
        onClick={() => {
          const choice = options.choices.find((c) => c.id === selected);
          if (!choice || sent) return;
          setSent(true);
          onPick(choice.value);
        }}
        disabled={!selected || sent}
        className="mt-3 inline-flex items-center gap-2 rounded-md px-4 py-2 text-[14px] font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        style={{ backgroundColor: INK }}
      >
        {sent ? "Sent" : "Continue"} {!sent && <ArrowRight size={14} />}
      </button>
    </div>
  );
}

// --------------------------------------------------
// Workflow design
// --------------------------------------------------

type DesignNode = {
  id: string;
  kind?: "trigger" | "step" | "agent";
  label: string;
  description?: string;
  icon?: string;
  x?: number;
  y?: number;
  tools?: { label: string; icon?: string }[];
};

type WorkflowDesign = {
  templateId: string;
  name: string;
  summary?: string;
  schedule?: string;
  price?: number;
  requires?: string;
  nodes: DesignNode[];
  edges: [string, string][];
};

const DESIGN_ICONS: Record<string, React.ElementType> = {
  schedule: CalendarClock,
  spreadsheet: FileSpreadsheet,
  document: FileText,
  ai: WorkflowIcon,
  branch: GitBranch,
  tax: Landmark,
  email: Mail,
  calculator: Calculator,
  memory: Database,
  drive: FolderOpen,
};
const iconFor = (key?: string): React.ElementType => (key && DESIGN_ICONS[key]) || FileText;

function parseDesign(raw: any): WorkflowDesign | undefined {
  if (!raw || typeof raw.templateId !== "string" || typeof raw.name !== "string") return undefined;
  if (!Array.isArray(raw.nodes) || raw.nodes.length === 0 || !Array.isArray(raw.edges)) return undefined;
  const nodes = raw.nodes.filter((n: any) => n && typeof n.id === "string" && typeof n.label === "string");
  if (nodes.length === 0) return undefined;
  const ids = new Set(nodes.map((n: any) => n.id));
  const edges = raw.edges.filter(
    (e: any) => Array.isArray(e) && e.length === 2 && ids.has(e[0]) && ids.has(e[1])
  ) as [string, string][];
  return { ...raw, nodes, edges };
}

function latestDesign(msgs: Msg[]): WorkflowDesign | null {
  for (let i = msgs.length - 1; i >= 0; i--) {
    if (msgs[i].role === "assistant" && msgs[i].workflow) return msgs[i].workflow!;
  }
  return null;
}

type Placed = DesignNode & {
  kind: "trigger" | "step" | "agent";
  cx: number;
  cy: number;
  w: number;
  h: number;
};

function layoutDesign(design: WorkflowDesign) {
  const S = 64;
  const base = design.nodes.map((n) => {
    const kind = n.kind ?? "step";
    return { ...n, kind, w: kind === "agent" ? 190 : S, h: S };
  });

  const explicit = base.every((n) => typeof n.x === "number" && typeof n.y === "number");
  let nodes: Placed[];
  let w: number;
  let h: number;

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
    base.forEach((n) => {
      (columns[layer[n.id]] ||= []).push(n);
    });

    const ROW = 150;
    const GAP = 110;
    const tallest = Math.max(...columns.filter(Boolean).map((c) => c.length));
    h = Math.max(370, tallest * ROW + 130);

    nodes = [];
    let x = 30;
    columns.filter(Boolean).forEach((col) => {
      const colW = Math.max(...col.map((n) => n.w));
      col.forEach((n, i) => {
        nodes.push({ ...n, cx: x + colW / 2, cy: h / 2 + (i - (col.length - 1) / 2) * ROW });
      });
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
    const el = wrapRef.current;
    if (!el) return;
    const fit = () => setScale(Math.max(0.5, Math.min(1, (el.clientWidth - 32) / flow.w)));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [flow.w]);

  useEffect(() => setSel(null), [design]);

  const byId = Object.fromEntries(flow.nodes.map((n) => [n.id, n]));
  const selected = sel ? byId[sel] : null;

  const slotX = (n: Placed, i: number) => n.cx - (((n.tools?.length ?? 1) - 1) * 42) / 2 + i * 42;

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={wrapRef}
        className="absolute inset-0 flex overflow-auto"
        style={{
          backgroundColor: "#FAFAFA",
          backgroundImage: "radial-gradient(#D4D4D8 1.2px, transparent 1.2px)",
          backgroundSize: "16px 16px",
        }}
        onClick={() => setSel(null)}
      >
        <div className="relative m-auto shrink-0" style={{ width: flow.w * scale, height: flow.h * scale }}>
          <div className="absolute left-0 top-0 origin-top-left" style={{ width: flow.w, height: flow.h, transform: `scale(${scale})` }}>
            <svg width={flow.w} height={flow.h} className="absolute inset-0">
              {flow.edges.map(([a, b]) => {
                const from = byId[a];
                const to = byId[b];
                const x1 = from.cx + from.w / 2;
                const y1 = from.cy;
                const x2 = to.cx - to.w / 2;
                const y2 = to.cy;
                const dx = Math.max(40, (x2 - x1) / 2);
                return (
                  <g key={`${a}-${b}`}>
                    <path d={`M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`} stroke="#BDBDC2" strokeWidth={2} fill="none" />
                    <circle cx={x1} cy={y1} r={4} fill="#6B6B72" />
                    <circle cx={x2} cy={y2} r={4} fill="#6B6B72" />
                  </g>
                );
              })}
              {flow.nodes.map((n) =>
                (n.tools ?? []).map((_, i) => {
                  const x = slotX(n, i);
                  const y = n.cy + n.h / 2;
                  return (
                    <g key={`${n.id}-t${i}`}>
                      <line x1={x} y1={y} x2={x} y2={y + 30} stroke="#BDBDC2" strokeWidth={2} />
                      <rect x={x - 4} y={y - 4} width={8} height={8} fill="#6B6B72" transform={`rotate(45 ${x} ${y})`} />
                    </g>
                  );
                })
              )}
            </svg>

            {flow.nodes.map((n) => {
              const Icon = iconFor(n.icon);
              const isSel = sel === n.id;
              return (
                <div key={n.id}>
                  <button
                    onClick={(e) => { e.stopPropagation(); setSel(n.id); }}
                    className="absolute flex items-center justify-center gap-2.5 transition hover:brightness-95"
                    style={{
                      left: n.cx - n.w / 2,
                      top: n.cy - n.h / 2,
                      width: n.w,
                      height: n.h,
                      backgroundColor: "#EFEFF1",
                      borderRadius: n.kind === "trigger" ? "32px 10px 10px 32px" : 12,
                      boxShadow: isSel ? `0 0 0 2px ${ACCENT}` : "none",
                      color: INK,
                    }}
                  >
                    <Icon size={n.kind === "agent" ? 22 : 26} strokeWidth={1.6} />
                    {n.kind === "agent" && <span className="text-[13px] font-medium">{n.label}</span>}
                  </button>

                  {n.kind !== "agent" && (
                    <div
                      className="pointer-events-none absolute text-center text-[12.5px] leading-tight"
                      style={{ left: n.cx - 65, width: 130, top: n.cy + n.h / 2 + 10, color: "#2A2F3A" }}
                    >
                      {n.label}
                    </div>
                  )}
                </div>
              );
            })}

            {flow.nodes.map((n) =>
              (n.tools ?? []).map((t, i) => {
                const Icon = iconFor(t.icon);
                return (
                  <span
                    key={`${n.id}-${t.label}-${i}`}
                    title={t.label}
                    className="absolute flex h-6 w-6 items-center justify-center rounded"
                    style={{ left: slotX(n, i) - 12, top: n.cy + n.h / 2 + 30, backgroundColor: "#EFEFF1", color: MUTED }}
                  >
                    <Icon size={13} />
                  </span>
                );
              })
            )}
          </div>
        </div>
      </div>

      {selected && (
        <div className="absolute bottom-4 left-4 max-w-[340px] rounded-lg bg-white p-4 shadow-lg" style={{ border: `1px solid ${LINE}` }}>
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-semibold" style={{ color: INK }}>{selected.label}</p>
            <button onClick={() => setSel(null)} aria-label="Close" style={{ color: MUTED }}><X size={14} /></button>
          </div>
          {selected.description && (
            <p className="mt-1 text-[13px] leading-relaxed" style={{ color: MUTED }}>{selected.description}</p>
          )}
        </div>
      )}
    </div>
  );
}

function PreviewPane({ design, onSetup }: { design: WorkflowDesign; onSetup: () => void }) {
  const facts: [string, string][] = [];
  if (design.schedule) facts.push(["Schedule", design.schedule]);
  if (typeof design.price === "number") facts.push(["Service fee", money(design.price)]);
  if (design.requires) facts.push(["Needs", design.requires]);

  const steps = [...layoutDesign(design).nodes].sort((a, b) => a.cx - b.cx || a.cy - b.cy).map((n) => n.label);

  return (
    <div className="flex-1 overflow-y-auto" style={{ backgroundColor: "#FAFAFA" }}>
      <div className="mx-auto max-w-[620px] px-6 py-10">
        <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: ACCENT }}>Automation</p>
        <h2 className="mt-1 text-2xl font-semibold" style={{ color: INK }}>{design.name}</h2>
        {design.summary && (
          <p className="mt-2 text-sm leading-relaxed" style={{ color: MUTED }}>{design.summary}</p>
        )}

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

        <button
          onClick={onSetup}
          className="mt-8 inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          style={{ backgroundColor: "#0B5D43" }}
        >
          <CheckCircle2 size={15} /> Activate workflow
        </button>
      </div>
    </div>
  );
}

function WorkingIndicator({ since }: { since: number }) {
  const [now, setNow] = useState(Date.now());
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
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
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-1.5 w-1.5 animate-pulse rounded-full" style={{ backgroundColor: ACCENT, animationDelay: `${i * 0.2}s` }} />
          ))}
        </span>
        Thinking…
      </div>
    </div>
  );
}

function RailBtn({ icon: Icon, label, onClick }: { icon: React.ElementType; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-md transition hover:bg-slate-100"
      style={{ color: "#475569" }}
    >
      <Icon size={17} />
    </button>
  );
}

type Pane = "preview" | "editor";

// --------------------------------------------------
// Main component
// --------------------------------------------------

export default function WorkflowsPage({
  onGoToPricing,
  onLinkPin,
  onNavigate,
  onExit,
  onSessionExpired,
  userName = "Sam",
}: {
  onGoToPricing?: () => void;
  onLinkPin?: () => void;
  onNavigate?: (page: string) => void;
  onExit?: () => void;
  onSessionExpired?: () => void;
  userName?: string;
}) {
  const { ensureApproved } = useProfileGate();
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

  function onChatScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const far = el.scrollHeight - el.scrollTop - el.clientHeight > 120;
    stickRef.current = !far;
    setShowJump(far);
  }

  const [workflows, setWorkflows] = useState<WorkflowItem[]>(initialWorkflows);
  const [tab, setTab] = useState<Tab>("all");
  const [notice, setNotice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [promoHidden, setPromoHidden] = useState(false);
  const [rail, setRail] = useState({ left: false, right: true });
  const [setupData, setSetupData] = useState<{ templateId: string; editingId?: string } | null>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const workflowsRef = useRef<HTMLElement>(null);

  const active = threads.find((t) => t.id === activeId) ?? null;
  const pending = active ? pendingIds.includes(active.id) : false;
  const design = active ? latestDesign(active.messages) : null;
  const split = !!design;
  const activeSince = active ? pendingSince[active.id] : undefined;

  useEffect(() => {
    if (window.innerWidth < 768) setSidebarOpen(false);
    try {
      const saved = sessionStorage.getItem(THREADS_STORAGE_KEY);
      if (saved) {
        const parsed: Thread[] = JSON.parse(saved);
        // Older saved replies stored actions as { label, page }; upgrade them.
        setThreads(
          parsed.map((t) => ({
            ...t,
            messages: t.messages.map((m) => ({ ...m, actions: normalizeActions(m.actions) })),
          }))
        );
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(THREADS_STORAGE_KEY, JSON.stringify(threads));
    } catch {}
  }, [threads, hydrated]);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (view === "chat" && stickRef.current) {
      endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [threads, pendingIds, view, activeId]);

  function updateRail() {
    const el = railRef.current;
    if (!el) return;
    setRail({
      left: el.scrollLeft > 8,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 8,
    });
  }
  useEffect(() => {
    updateRail();
    window.addEventListener("resize", updateRail);
    return () => window.removeEventListener("resize", updateRail);
  }, [isLoading, promoHidden, view]);

  function scrollRail(dir: 1 | -1) {
    railRef.current?.scrollBy({ left: dir * 640, behavior: "smooth" });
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
    patchThread(threadId, (t) => ({
      ...t,
      messages: [...t.messages, { id: uid(), role: "user", text: trimmed }],
    }));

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
        messages: [
          ...t.messages,
          {
            id: uid(),
            role: "assistant",
            text: result.reply.text,
            actions: result.reply.actions,
            emails: result.reply.emails,
            options: result.reply.options,
            workflow: result.reply.workflow,
            seconds: elapsed(),
          },
        ],
      }));
    } catch (error) {
      console.error("[Solora AI] Request failed:", error);
      const msg = error instanceof Error ? error.message : "An unexpected error occurred.";
      patchThread(threadId, (t) => ({
        ...t,
        messages: [
          ...t.messages,
          { id: uid(), role: "assistant", text: `I'm having trouble connecting to Solora right now. ${msg} Please try again.`, seconds: elapsed() },
        ],
      }));
    } finally {
      pendingRef.current.delete(threadId);
      setPendingIds((p) => p.filter((id) => id !== threadId));
      setPendingSince((p) => {
        const { [threadId]: _gone, ...rest } = p;
        return rest;
      });
    }
  }

  // The backend does not accept attachments yet, so be upfront about it.
  function warnIfFilesDropped(payload?: PromptSubmit) {
    if (payload && payload.files.length > 0) {
      setNotice("File uploads aren't supported by Solora yet, so your message was sent without the attachments.");
    }
  }

  function startChat(text: string, payload?: PromptSubmit) {
    const t = text.trim();
    if (!t) return;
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
    if (window.innerWidth >= 768) setSidebarOpen(true);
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
    if (action.kind === "prompt") {
      if (active) send(action.prompt, active.id);
      return;
    }
    const to = action.to;
    if (to === "Workflows" || to === "/workflows") {
      goHome();
      return;
    }
    if (to.startsWith("/plugins")) {
      openPlugins();
      return;
    }
    if (onNavigate) onNavigate(to);
    else setNotice(`Open ${to} from the TaxFlow menu.`);
  }

  function exitWorkspace() {
    if (onExit) onExit();
    else onNavigate?.("Overview");
  }

  function scrollToRail() {
    setView("home");
    setTimeout(() => railRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
    if (window.innerWidth < 768) setSidebarOpen(false);
  }

  function scrollToWorkflows() {
    setView("home");
    setTimeout(() => workflowsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    if (window.innerWidth < 768) setSidebarOpen(false);
  }

  function openPlugins() {
    setView("plugins");
    setActiveId(null);
    if (window.innerWidth < 768) setSidebarOpen(false);
  }

  function startSetup(templateId: string, wf?: WorkflowItem) {
    if (!ensureApproved()) return;
    if (!TEMPLATES.some((t) => t.id === templateId)) {
      setNotice("This workflow can't be set up from here yet.");
      return;
    }
    setSetupData({ templateId, editingId: wf?.id });
  }

  function handleSaveSetup(status: WfStatus, formData: any) {
    const tpl = TEMPLATES.find((t) => t.id === setupData?.templateId)!;
    const item: WorkflowItem = {
      id: setupData?.editingId ?? `w${Date.now()}`,
      templateId: tpl.id,
      name: tpl.name,
      pin: formData.pin,
      frequency: "Monthly",
      status,
      note: status === "draft" ? "Review and activate to start filing." : undefined,
      lastRun: "Not run yet",
      nextRun: status === "active" ? "20 Dec 2026" : "Not scheduled",
    };

    setWorkflows((prev) =>
      setupData?.editingId ? prev.map((w) => (w.id === setupData.editingId ? item : w)) : [...prev, item]
    );
    setSetupData(null);
    setView("home");
    setTab(status === "active" ? "active" : "drafts");
    setNotice(status === "active" ? `${item.name} is now active.` : `${item.name} saved as a draft.`);
  }

  const visible = workflows.filter((w) =>
    tab === "active" ? w.status === "active" : tab === "drafts" ? w.status === "draft" : true
  );

  const recent = threads.filter(
    (t) => t.messages.length > 0 && t.title.toLowerCase().includes(search.trim().toLowerCase())
  );

  const navItems = [
    { label: "Templates", icon: Bookmark, active: false, onClick: scrollToRail },
    { label: "My workflows", icon: WorkflowIcon, active: false, onClick: scrollToWorkflows },
    { label: "Plugins", icon: Plug, active: view === "plugins", onClick: openPlugins },
  ];

  return (
    <div className="fixed inset-0 z-50 flex" style={{ backgroundColor: PAGE_BG }}>
      {setupData && (
        <WorkflowSetup
          templateId={setupData.templateId}
          editingWorkflow={workflows.find((w) => w.id === setupData.editingId)}
          existingWorkflows={workflows}
          onCancel={() => setSetupData(null)}
          onSave={handleSaveSetup}
        />
      )}

      {sidebarOpen && (
        <div className="fixed inset-0 z-10 bg-black/30 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {sidebarOpen ? (
        <aside
          className="fixed inset-y-0 left-0 z-20 flex w-[260px] shrink-0 flex-col bg-white md:static"
          style={{ borderRight: `1px solid ${LINE}` }}
        >
          <div className="flex items-center justify-between px-3 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-sm font-bold text-white" style={{ backgroundColor: "#0B5D43" }}>
                {userName.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-semibold" style={{ color: INK }}>{userName}&apos;s Workspace</p>
                <p className="text-xs" style={{ color: MUTED }}>TaxFlow</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              aria-label="Collapse sidebar"
              className="rounded p-1.5 transition hover:bg-slate-100"
              style={{ color: MUTED }}
            >
              <PanelLeftClose size={17} />
            </button>
          </div>

          <div className="px-3">
            <button
              onClick={goHome}
              className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition hover:bg-slate-100"
              style={{ color: INK }}
            >
              <Plus size={16} /> New
            </button>

            {searchOpen ? (
              <div className="mt-0.5 flex items-center gap-2.5 rounded-md px-2.5 py-2" style={{ border: `1px solid ${LINE}` }}>
                <SearchIcon size={16} style={{ color: MUTED }} />
                <input
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onBlur={() => { if (!search) setSearchOpen(false); }}
                  placeholder="Search chats"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-[#94A3B8]"
                  style={{ color: INK }}
                />
              </div>
            ) : (
              <button
                onClick={() => setSearchOpen(true)}
                className="mt-0.5 flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition hover:bg-slate-100"
                style={{ color: INK }}
              >
                <SearchIcon size={16} /> Search
              </button>
            )}
          </div>

          <nav className="mt-3 space-y-0.5 px-3">
            {navItems.map((n) => {
              const Icon = n.icon;
              return (
                <button
                  key={n.label}
                  onClick={n.onClick}
                  className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm transition ${n.active ? "bg-slate-100 font-medium" : "hover:bg-slate-50"}`}
                  style={{ color: INK }}
                >
                  <Icon size={16} style={{ color: MUTED }} /> {n.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-5 min-h-0 flex-1 overflow-y-auto px-3">
            <p className="px-2.5 pb-1.5 text-[11px] font-semibold tracking-wide" style={{ color: MUTED }}>Recent chats</p>
            {recent.length === 0 ? (
              <p className="px-2.5 text-[13px]" style={{ color: MUTED }}>
                {search ? "No chats match your search." : "Your conversations will appear here."}
              </p>
            ) : (
              <ul className="space-y-0.5">
                {recent.map((th) => {
                  const isActive = view === "chat" && th.id === activeId;
                  return (
                    <li key={th.id} className="group relative">
                      <button
                        onClick={() => openThread(th.id)}
                        className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 pr-8 text-left text-[13px] transition ${isActive ? "bg-slate-100 font-medium" : "hover:bg-slate-50"}`}
                        style={{ color: INK }}
                      >
                        <MessageSquare size={14} className="shrink-0" style={{ color: MUTED }} />
                        <span className="truncate">{th.title}</span>
                      </button>
                      <button
                        onClick={() => deleteThread(th.id)}
                        aria-label={`Delete ${th.title}`}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1 opacity-0 transition hover:bg-slate-200 group-hover:opacity-100 focus:opacity-100"
                        style={{ color: MUTED }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="p-3" style={{ borderTop: `1px solid ${LINE}` }}>
            <button
              onClick={exitWorkspace}
              className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition hover:bg-slate-100"
              style={{ color: INK }}
            >
              <ChevronLeft size={16} style={{ color: MUTED }} /> Back to TaxFlow
            </button>
          </div>
        </aside>
      ) : (
        <aside
          className="flex w-[52px] shrink-0 flex-col items-center gap-1 bg-white py-3"
          style={{ borderRight: `1px solid ${LINE}` }}
        >
          <span className="mb-2 flex h-8 w-8 items-center justify-center rounded-md" style={{ backgroundColor: INK }}>
            <WorkflowIcon size={16} className="text-white" />
          </span>
          <RailBtn icon={PanelLeftOpen} label="Expand sidebar" onClick={() => setSidebarOpen(true)} />
          <RailBtn icon={SquarePen} label="New" onClick={goHome} />
          <RailBtn icon={SearchIcon} label="Search" onClick={() => { setSidebarOpen(true); setSearchOpen(true); }} />
          <div className="my-2 h-px w-6" style={{ backgroundColor: LINE }} />
          <RailBtn icon={Bookmark} label="Templates" onClick={scrollToRail} />
          <RailBtn icon={FolderOpen} label="My workflows" onClick={scrollToWorkflows} />
          <RailBtn icon={Plug} label="Plugins" onClick={openPlugins} />
          <div className="flex-1" />
          <RailBtn icon={ChevronLeft} label="Back to TaxFlow" onClick={exitWorkspace} />
          <span className="mt-1 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white" style={{ backgroundColor: "#0B5D43" }}>
            {userName.charAt(0).toUpperCase()}
          </span>
        </aside>
      )}

      <main className="relative flex min-w-0 flex-1 flex-col">
        {notice && (
          <div className="mx-auto mt-3 flex w-full max-w-[700px] shrink-0 items-center justify-between gap-3 rounded-md px-4 py-3 text-sm" style={{ backgroundColor: "#EEF3EF", border: "1px solid #D5E2D8", color: "#1E4D36" }}>
            <span className="flex items-center gap-2"><CheckCircle2 size={16} className="shrink-0" />{notice}</span>
            <button onClick={() => setNotice(null)} aria-label="Dismiss"><X size={15} /></button>
          </div>
        )}

        {view === "plugins" && (
          <PluginsPage
            onSessionExpired={onSessionExpired}
          />
        )}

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
                <button
                  onClick={() => setMobileChat(true)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition lg:hidden ${mobileChat ? "bg-white shadow-sm" : ""}`}
                  style={{ color: mobileChat ? INK : MUTED }}
                >
                  <MessageSquare size={14} /> Chat
                </button>
                {([["preview", "Preview", Monitor], ["editor", "Editor", WorkflowIcon]] as [Pane, string, React.ElementType][]).map(([id, label, Icon]) => {
                  const on = pane === id && !mobileChat;
                  const onLg = pane === id;
                  return (
                    <button
                      key={id}
                      onClick={() => { setPane(id); setMobileChat(false); }}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition ${on ? "bg-white shadow-sm" : onLg ? "lg:bg-white lg:shadow-sm" : ""}`}
                      style={{ color: onLg ? INK : MUTED }}
                    >
                      <Icon size={14} /> {label}
                    </button>
                  );
                })}
              </div>

              <div className="flex min-w-0 shrink-0 items-center justify-end">
                {design && (
                  <button
                    onClick={() => startSetup(design.templateId)}
                    className="hidden items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-semibold text-white transition hover:opacity-90 sm:inline-flex"
                    style={{ backgroundColor: "#0B5D43" }}
                  >
                    <CheckCircle2 size={14} /> Activate workflow
                  </button>
                )}
              </div>
            </header>

            <div className="flex min-h-0 flex-1">
              <section
                className={`${split ? `${mobileChat ? "flex" : "hidden"} lg:flex lg:w-[400px] lg:shrink-0` : "flex"} min-h-0 w-full flex-col bg-white`}
                style={split ? { borderRight: `1px solid ${LINE}` } : undefined}
              >
                <div className="relative min-h-0 flex-1">
                  <div ref={scrollRef} onScroll={onChatScroll} className="h-full overflow-y-auto">
                    <div className={`space-y-7 px-4 py-6 ${split ? "" : "mx-auto w-full max-w-[780px]"}`}>
                      {active.messages.map((m) =>
                        m.role === "user" ? (
                          <div key={m.id} className="flex justify-end">
                            <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-[16px] leading-relaxed" style={{ backgroundColor: "#F1F3F5", color: INK }}>
                              {m.text}
                            </div>
                          </div>
                        ) : (
                          <div key={m.id}>
                            {m.seconds && (
                              <p className="mb-3 text-[13px]" style={{ color: MUTED }}>
                                Worked for <strong className="font-semibold" style={{ color: "#334155" }}>{m.seconds}s</strong>
                              </p>
                            )}
                            <MarkdownText text={m.text} />
                            {m.emails && m.emails.length > 0 && <EmailCards emails={m.emails} />}
                            {m.options && (
                              <OptionsPicker
                                options={m.options}
                                onPick={(value) => send(value, active.id)}
                              />
                            )}
                            {m.actions && m.actions.length > 0 && (
                              <div className="mt-4 flex flex-wrap gap-2">
                                {m.actions.map((a) => (
                                  <button
                                    key={a.id}
                                    onClick={() => runAction(a)}
                                    disabled={a.kind === "prompt" && pending}
                                    className="inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-[14px] font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                                    style={{ backgroundColor: INK }}
                                  >
                                    {a.label} {a.kind === "navigate" && <ArrowRight size={14} />}
                                  </button>
                                ))}
                              </div>
                            )}
                            <div className="mt-3 flex items-center">
                              <CopyButton text={m.text} label="Copy reply" />
                            </div>
                          </div>
                        )
                      )}

                      {pending && activeSince && <WorkingIndicator since={activeSince} />}
                      <div ref={endRef} />
                    </div>
                  </div>

                  {showJump && (
                    <button
                      onClick={() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })}
                      aria-label="Scroll to bottom"
                      className="absolute bottom-3 left-1/2 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full bg-white shadow-md transition hover:bg-slate-50"
                      style={{ border: `1px solid ${BORDER}`, color: INK }}
                    >
                      <ArrowDown size={17} />
                    </button>
                  )}
                </div>

                <div className={`px-3 pb-3 pt-1 ${split ? "" : "mx-auto w-full max-w-[780px]"}`}>
                  <PromptBox
                    value={chatInput}
                    onChange={setChatInput}
                    onSubmit={submitChatInput}
                    disabled={pending}
                    placeholder="Ask Solora AI…"
                    inputRef={chatPromptRef}
                  />
                  <p className="mt-2 text-center text-[11px]" style={{ color: MUTED }}>
                    Solora AI can make mistakes. Check important details.
                  </p>
                </div>
              </section>

              <section className={`${split ? `${mobileChat ? "hidden" : "flex"} lg:flex` : "hidden"} min-h-0 min-w-0 flex-1 flex-col`}>
                {!design ? null : pane === "editor" ? (
                  <FlowCanvas design={design} />
                ) : (
                  <PreviewPane design={design} onSetup={() => startSetup(design.templateId)} />
                )}
              </section>
            </div>
          </div>
        )}

        {view === "home" && (
          <div className="flex-1 overflow-y-auto">
            <div className="mx-auto max-w-[1000px] space-y-14 px-6 pb-16">
              <section className="px-1 pt-24">
                <div className="mx-auto max-w-[700px]">
                  <h1
                    aria-label={`What do you want to automate ${displayName}?`}
                    className="text-center text-[34px] font-medium leading-tight tracking-[-0.015em] sm:text-[44px]"
                    style={{ color: INK }}
                  >
                    <TypingHeadline name={displayName} />
                  </h1>

                  <div className="mt-9">
                    <PromptBox
                      value={prompt}
                      onChange={setPrompt}
                      onSubmit={(p) => startChat(prompt, p)}
                      placeholder="Ask Solora AI to set up a tax automation…"
                      rows={2}
                      inputRef={homePromptRef}
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        onClick={() => startChat(q)}
                        className="rounded-full bg-white px-3.5 py-1.5 text-[13px] transition hover:bg-slate-50"
                        style={{ border: `1px solid ${BORDER}`, color: "#475569" }}
                      >
                        {q}
                      </button>
                    ))}
                  </div>

                </div>
              </section>

              <section className="px-1">
                <h2 className="text-[17px] font-semibold" style={{ color: INK }}>Made for your tax obligations</h2>

                <div className="relative mt-4">
                  <div
                    ref={railRef}
                    onScroll={updateRail}
                    className="flex snap-x gap-4 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  >
                    {!promoHidden && (
                      <div className="flex w-[300px] shrink-0 snap-start flex-col rounded-md bg-white p-5" style={{ border: `1px solid ${LINE}` }}>
                        <span className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: INK }}>
                          <Landmark size={20} className="text-white" />
                        </span>
                        <h3 className="mt-5 text-[17px] font-semibold leading-snug" style={{ color: INK }}>Show only what applies to you</h3>
                        <p className="mt-2 text-sm leading-relaxed" style={{ color: MUTED }}>
                          Link your KRA PIN and we will highlight the automations that match your registered obligations.
                        </p>
                        <div className="mt-5 flex items-center gap-4">
                          <button
                            onClick={() => (onLinkPin ? onLinkPin() : setNotice("KRA PIN linking is not connected yet."))}
                            className="inline-flex items-center gap-2 rounded px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
                            style={{ backgroundColor: INK }}
                          >
                            Link KRA PIN <ArrowRight size={15} />
                          </button>
                          <button onClick={() => setPromoHidden(true)} className="text-sm" style={{ color: MUTED }}>Not now</button>
                        </div>
                        <p className="mt-auto flex items-center gap-2 pt-6 text-[13px]" style={{ color: MUTED }}>
                          <Lock size={14} /> Takes 2 minutes · unlink anytime
                        </p>
                      </div>
                    )}

                    {GALLERY.map((g) => {
                      const svc = TEMPLATES.find((t) => t.id === g.templateId)!;

                      if (isLoading) {
                        return (
                          <div key={g.id} className="w-[300px] shrink-0 snap-start overflow-hidden rounded-md bg-white" style={{ border: `1px solid ${LINE}` }}>
                            <div className="h-[134px] animate-pulse bg-[#E2E8F0]" />
                            <div className="animate-pulse p-4">
                              <div className="h-4 w-11/12 rounded bg-[#E2E8F0]" />
                              <div className="mt-2 h-4 w-2/3 rounded bg-[#E2E8F0]" />
                              <div className="mt-5 h-3 w-1/2 rounded bg-[#E2E8F0]" />
                            </div>
                          </div>
                        );
                      }

                      return (
                        <button
                          key={g.id}
                          onClick={() => startSetup(g.templateId)}
                          className="group w-[300px] shrink-0 snap-start overflow-hidden rounded-md bg-white text-left transition hover:border-[#94A3B8] hover:shadow-[0_4px_14px_rgba(11,27,54,0.07)]"
                          style={{ border: `1px solid ${LINE}` }}
                        >
                          <div
                            className="flex h-[134px] items-center justify-center"
                            style={{
                              backgroundColor: g.band,
                              backgroundImage:
                                "linear-gradient(rgba(255,255,255,0.32) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.32) 1px, transparent 1px)",
                              backgroundSize: "16px 16px",
                            }}
                          >
                            <div className="flex items-center gap-2 rounded-lg bg-white p-2 shadow-[0_1px_3px_rgba(11,27,54,0.08)]">
                              {g.integrations.filter((k) => k !== "itax").map((k) => {
                                const Icon = INTEGRATIONS[k].icon;
                                return (
                                  <span key={k} className="flex h-10 w-10 items-center justify-center rounded-md" style={{ border: `1px solid ${LINE}` }}>
                                    <Icon size={19} className={INTEGRATIONS[k].color} />
                                  </span>
                                );
                              })}
                              <ArrowRight size={15} className="mx-0.5" style={{ color: MUTED }} />
                              <span className="flex h-10 w-10 items-center justify-center rounded-md" style={{ backgroundColor: INK }}>
                                <Landmark size={19} className="text-white" />
                              </span>
                            </div>
                          </div>

                          <div className="p-4">
                            <h3 className="min-h-[2.75rem] text-[17px] font-semibold leading-snug" style={{ color: INK }}>{g.headline}</h3>
                            <div className="mt-3 flex items-center gap-1.5 text-[13px]" style={{ color: MUTED }}>
                              <CalendarClock size={14} />{svc.schedule}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {rail.right && (
                    <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-20" style={{ background: `linear-gradient(to right, transparent, ${PAGE_BG})` }} />
                  )}
                  {rail.left && (
                    <button
                      onClick={() => scrollRail(-1)}
                      aria-label="Scroll left"
                      className="absolute left-0 top-[67px] z-10 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-md transition hover:bg-[#F1F5F9]"
                      style={{ border: `1px solid ${LINE}`, color: INK }}
                    >
                      <ChevronLeft size={18} />
                    </button>
                  )}
                  {rail.right && (
                    <button
                      onClick={() => scrollRail(1)}
                      aria-label="Scroll right"
                      className="absolute right-0 top-[67px] z-10 flex h-9 w-9 translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-md transition hover:bg-[#F1F5F9]"
                      style={{ border: `1px solid ${LINE}`, color: INK }}
                    >
                      <ChevronRight size={18} />
                    </button>
                  )}
                </div>
              </section>

              <section ref={workflowsRef} className="px-1">
                <h2 className="text-[17px] font-semibold" style={{ color: INK }}>Your workflows</h2>

                <div className="mt-3 flex gap-6" style={{ borderBottom: `1px solid ${LINE}` }}>
                  {([["all", "All"], ["active", "Active"], ["drafts", "Drafts"]] as [Tab, string][]).map(([id, label]) => (
                    <button
                      key={id}
                      onClick={() => setTab(id)}
                      className="-mb-px border-b-2 py-2.5 text-sm font-medium transition"
                      style={tab === id ? { borderColor: INK, color: INK } : { borderColor: "transparent", color: MUTED }}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="mt-4 overflow-hidden rounded-md bg-white" style={{ border: `1px solid ${LINE}` }}>
                  {visible.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                      <p className="text-sm font-semibold" style={{ color: INK }}>Nothing here yet</p>
                      <p className="mx-auto mt-1 max-w-sm text-sm" style={{ color: MUTED }}>
                        Describe what you need in the box above or pick a template to set up your first automation.
                      </p>
                    </div>
                  ) : (
                    <div>
                      {visible.map((w, i) => {
                        const meta = statusMeta[w.status];
                        return (
                          <div
                            key={w.id}
                            className="flex flex-col gap-4 p-5 transition hover:bg-[#F8FAFC] md:flex-row md:items-center md:justify-between"
                            style={i > 0 ? { borderTop: `1px solid ${LINE}` } : undefined}
                          >
                            <div className="flex min-w-0 items-start gap-3">
                              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md" style={{ backgroundColor: "#E6EEE8", color: "#1E6B4F" }}>
                                <WorkflowIcon size={18} />
                              </span>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold" style={{ color: INK }}>{w.name}</p>
                                <p className="mt-0.5 text-[13px]" style={{ color: MUTED }}>{w.pin ? `KRA PIN ${maskPin(w.pin)}` : "KRA account not linked"} · {w.frequency}</p>
                                {w.note && <p className={`mt-1 text-xs ${w.status === "attention" ? "text-red-600" : "text-amber-700"}`}>{w.note}</p>}
                                <p className="mt-1.5 flex items-center gap-1.5 text-xs" style={{ color: MUTED }}><Clock3 size={12} /> Last run {w.lastRun} · Next run {w.nextRun}</p>
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-3">
                              <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${meta.cls}`}>{meta.label}</span>
                              {w.status === "active" && <button className="rounded px-4 py-2 text-sm font-semibold transition hover:bg-[#F1F5F9]" style={{ border: `1px solid ${BORDER}`, color: INK }}>Manage</button>}
                              {w.status === "draft" && <button onClick={() => startSetup(w.templateId, w)} className="rounded px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90" style={{ backgroundColor: INK }}>Continue setup</button>}
                              {w.status === "attention" && <button onClick={onGoToPricing} className="rounded px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90" style={{ backgroundColor: INK }}>Renew service</button>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function WorkflowSetup({
  templateId,
  editingWorkflow,
  existingWorkflows,
  onCancel,
  onSave,
}: {
  templateId: string;
  editingWorkflow?: WorkflowItem;
  existingWorkflows: WorkflowItem[];
  onCancel: () => void;
  onSave: (status: WfStatus, form: any) => void;
}) {
  const tpl = TEMPLATES.find((t) => t.id === templateId)!;

  const [currentStep, setCurrentStep] = useState(1);
  const STEPS = [
    { num: 1, label: "Automation Details" },
    { num: 2, label: "KRA Verification" },
    { num: 3, label: "Subscription & Activation" },
  ];

  const [accountType, setAccountType] = useState<"individual" | "business">("individual");
  const [pinInput, setPinInput] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [hasVerified, setHasVerified] = useState(false);
  const [verifiedData, setVerifiedData] = useState<any>(null);
  const [pinError, setPinError] = useState<string | null>(null);

  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const newPinUpper = pinInput.trim().toUpperCase();
  const usedPins = existingWorkflows.filter((w) => w.id !== editingWorkflow?.id && w.pin).map((w) => w.pin as string);
  const pinTaken = usedPins.includes(newPinUpper);

  function handleVerifyPin() {
    setPinError(null);
    if (!PIN_FORMAT.test(newPinUpper)) {
      setPinError("Invalid KRA PIN format. It should be a letter, 9 digits, and a letter.");
      return;
    }
    if (pinTaken) {
      setPinError("This KRA PIN is already connected to another workflow.");
      return;
    }

    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      const mockObligation = newPinUpper.endsWith("Z") ? "VAT" : "Nil Returns";
      setVerifiedData({
        pin: newPinUpper,
        firstName: "John",
        middleName: "M.",
        surname: "Doe",
        obligation: mockObligation,
        matches: mockObligation === tpl.obligation,
      });
      setHasVerified(true);
    }, 1500);
  }

  function handleProcessPayment() {
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      setPaymentSuccess(true);
      setTimeout(() => {
        onSave("active", { pin: newPinUpper, mode: "auto" });
      }, 1500);
    }, 2000);
  }

  const canProceedStep2 = hasVerified && verifiedData?.matches === true;

  return (
    <div className="fixed inset-0 z-[100] flex bg-white">
      <div className="hidden w-64 flex-col border-r border-slate-200 bg-[#F8FAFC] md:flex">
        <div className="p-6 border-b border-slate-200">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Form Navigation</p>
        </div>
        <div className="flex-1 p-6 space-y-6">
          {STEPS.map((step) => (
            <div key={step.num} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${currentStep === step.num ? "bg-emerald-500 text-white" : currentStep > step.num ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500"}`}>
                  {currentStep > step.num ? <Check size={14} /> : step.num}
                </div>
                {step.num !== STEPS.length && (
                  <div className={`mt-1 h-full w-px ${currentStep > step.num ? "bg-emerald-200" : "bg-slate-200"}`} />
                )}
              </div>
              <div>
                <p className={`text-sm font-semibold ${currentStep === step.num ? "text-slate-900" : "text-slate-500"}`}>{step.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-1 flex-col overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-200 px-8 py-4 bg-white sticky top-0 z-10">
          <h1 className="text-lg font-semibold text-slate-800">{tpl.name}</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500">Step {currentStep} / {STEPS.length}</span>
            <button onClick={onCancel} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="mx-auto w-full max-w-3xl px-8 py-10 pb-32">
          {currentStep === 1 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 mb-4">{tpl.name} Setup Instructions</h2>
                <div className="rounded-lg bg-emerald-50 border border-emerald-100 p-4 text-sm text-emerald-800 leading-relaxed">
                  Review the instructions carefully before proceeding. You will be asked to verify your KRA PIN and configure submission preferences in the next steps.
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-slate-900">How long does it take to get started?</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Once your workflow is activated, TaxFlow will automatically prepare the necessary returns based on your schedule. You can choose to manually review each return before it is filed, or let it file automatically.
                </p>
                <p className="text-xs font-semibold text-red-600 uppercase tracking-wide">
                  All workflows must be authorized. Manual filing is not supported.
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-slate-900">How it works</h3>
                <ol className="list-decimal pl-5 text-sm text-slate-600 space-y-2 marker:text-slate-400">
                  <li>Verify your KRA PIN and tax obligation type.</li>
                  <li>Choose the payment method for the service fee (billed to your subscription).</li>
                  <li>Authorize TaxFlow to securely file on your behalf.</li>
                  <li>Our system automatically prepares and files your return on schedule.</li>
                  <li>Download your acknowledgement receipt from the Documents page.</li>
                </ol>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-slate-900">Requirements for setup</h3>
                <ol className="list-decimal pl-5 text-sm text-slate-600 space-y-2 marker:text-slate-400">
                  <li>A valid KRA PIN linked to the correct obligation.</li>
                  <li>An active TaxFlow subscription that covers this service.</li>
                  <li>Authorization to file on your behalf.</li>
                  <li>Any necessary supporting documents for specific tax types.</li>
                </ol>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-slate-900">Pricing Table</h3>
                <div className="overflow-hidden rounded-lg border border-slate-200">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3 font-semibold text-slate-700">Service</th>
                        <th className="px-4 py-3 font-semibold text-slate-700 text-right">Fee (KSh)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="px-4 py-3 text-slate-600">{tpl.name}</td>
                        <td className="px-4 py-3 text-slate-600 text-right font-mono">{tpl.price.toLocaleString()}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
              {hasVerified && !verifiedData.matches && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3 text-red-800 shadow-sm">
                  <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-sm">Obligation Mismatch</h4>
                    <p className="text-sm mt-1">
                      The KRA PIN you entered is registered for <strong>{verifiedData.obligation}</strong>, but you are trying to set up a <strong>{tpl.name}</strong> workflow. Please enter a PIN registered for {tpl.name}.
                    </p>
                  </div>
                </div>
              )}

              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 mb-2">KRA PIN Verification</h2>
                <p className="text-sm text-slate-500">We will verify this PIN with iTax to ensure it matches the selected automation ({tpl.name}).</p>
              </div>

              <section className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Account Type</label>
                  <div className="flex gap-4">
                    <label className={`flex flex-1 cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${accountType === "individual" ? "border-[#0B1B36] bg-slate-50" : "border-slate-200 hover:border-slate-300"}`}>
                      <input type="radio" checked={accountType === "individual"} onChange={() => { setAccountType("individual"); setHasVerified(false); }} />
                      <User size={18} className="text-slate-600" />
                      <span className="font-semibold text-slate-800">Individual</span>
                    </label>
                    <label className={`flex flex-1 cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${accountType === "business" ? "border-[#0B1B36] bg-slate-50" : "border-slate-200 hover:border-slate-300"}`}>
                      <input type="radio" checked={accountType === "business"} onChange={() => { setAccountType("business"); setHasVerified(false); }} />
                      <Building size={18} className="text-slate-600" />
                      <span className="font-semibold text-slate-800">Business</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Enter KRA PIN</label>
                  <div className="flex gap-3">
                    <input
                      value={pinInput}
                      onChange={(e) => { setPinInput(e.target.value.toUpperCase()); setHasVerified(false); setPinError(null); }}
                      placeholder="e.g. A123456789Z"
                      maxLength={11}
                      className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm font-mono uppercase outline-none focus:border-[#0B1B36] focus:ring-1 focus:ring-[#0B1B36]"
                    />
                    <button
                      onClick={handleVerifyPin}
                      disabled={!pinInput || isVerifying}
                      className="rounded-xl bg-[#0B1B36] px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50 flex items-center gap-2"
                    >
                      {isVerifying ? <Loader2 size={18} className="animate-spin" /> : "Verify PIN"}
                    </button>
                  </div>
                  {pinError && <p className="mt-2 text-sm text-red-600 flex items-center gap-1"><AlertCircle size={14} /> {pinError}</p>}
                </div>

                {hasVerified && verifiedData && (
                  <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 space-y-4 animate-in fade-in zoom-in-95 duration-200">
                    <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm mb-2">
                      <CheckCircle2 size={18} />
                      PIN verified successfully via iTax
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-slate-500 mb-1">First Name</p>
                        <p className="font-semibold text-slate-900">{verifiedData.firstName}</p>
                      </div>
                      <div>
                        <p className="text-slate-500 mb-1">Surname</p>
                        <p className="font-semibold text-slate-900">{verifiedData.surname}</p>
                      </div>
                      <div>
                        <p className="text-slate-500 mb-1">Middle Name</p>
                        <p className="font-semibold text-slate-900">{verifiedData.middleName}</p>
                      </div>
                      <div>
                        <p className="text-slate-500 mb-1">Registered Obligation</p>
                        <p className={`font-semibold ${verifiedData.matches ? "text-emerald-700" : "text-red-600"}`}>
                          {verifiedData.obligation}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </section>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 mb-2">Subscription & Activation</h2>
                <p className="text-sm text-slate-500">Confirm your payment details to activate this automation.</p>
              </div>

              {paymentSuccess ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-10 text-center space-y-4">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <CheckCircle2 size={32} />
                  </div>
                  <h3 className="text-2xl font-bold text-emerald-900">Payment Successful!</h3>
                  <p className="text-emerald-700">Your workflow is now active and has been submitted for processing.</p>
                  <p className="text-sm text-emerald-600 animate-pulse">Redirecting...</p>
                </div>
              ) : (
                <>
                  <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                    <div className="bg-slate-50 p-5 border-b border-slate-200">
                      <h3 className="font-bold text-slate-900">Order Summary</h3>
                    </div>
                    <div className="p-5 space-y-4 text-sm">
                      <div className="flex justify-between items-start gap-4">
                        <span className="text-slate-500">Service</span>
                        <span className="font-semibold text-slate-900 text-right">{tpl.name}</span>
                      </div>
                      <div className="flex justify-between items-start gap-4">
                        <span className="text-slate-500">KRA PIN</span>
                        <span className="font-semibold text-slate-900 text-right font-mono">{maskPin(pinInput)}</span>
                      </div>
                      <div className="flex justify-between items-start gap-4">
                        <span className="text-slate-500">Taxpayer</span>
                        <span className="font-semibold text-slate-900 text-right">{verifiedData?.firstName} {verifiedData?.surname}</span>
                      </div>
                      <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                        <span className="text-slate-500 font-semibold">Total Due Today</span>
                        <span className="font-bold text-xl text-slate-900">{money(tpl.price)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Payment Method</h3>
                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#0B1B36] bg-slate-50 p-4">
                      <input type="radio" checked readOnly />
                      <Smartphone size={20} className="text-green-600" />
                      <span className="font-semibold text-slate-800 flex-1">M-Pesa</span>
                      <span className="text-xs text-slate-500">Pay via STK Push</span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-4 opacity-50">
                      <input type="radio" disabled />
                      <CreditCard size={20} className="text-slate-400" />
                      <span className="font-semibold text-slate-800 flex-1">Credit / Debit Card</span>
                      <span className="text-xs text-slate-500">Coming soon</span>
                    </label>
                  </div>

                  <div className="pt-4 border-t border-slate-200">
                    <label className="flex items-start gap-3 cursor-pointer group">
                      <input type="checkbox" defaultChecked className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600" />
                      <span className="text-sm text-slate-600 leading-relaxed group-hover:text-slate-800">
                        I authorize TaxFlow to charge my payment method and securely file returns on my behalf.
                      </span>
                    </label>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <div className="sticky bottom-0 border-t border-slate-200 bg-white px-8 py-4 flex items-center justify-between mt-auto">
          <div>
            {currentStep > 1 ? (
              <button
                onClick={() => setCurrentStep((s) => s - 1)}
                disabled={paymentSuccess || isProcessingPayment}
                className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
              >
                Back
              </button>
            ) : (
              <button onClick={onCancel} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100">
                Cancel
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {currentStep === 1 && (
              <button disabled className="rounded-xl bg-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-500 cursor-not-allowed shadow-sm">
                Coming Soon
              </button>
            )}

            {currentStep === 2 && (
              <button
                onClick={() => setCurrentStep(3)}
                disabled={!canProceedStep2}
                className="rounded-xl bg-[#0B1B36] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next Step
              </button>
            )}

            {currentStep === 3 && !paymentSuccess && (
              <button
                onClick={handleProcessPayment}
                disabled={isProcessingPayment}
                className="rounded-xl bg-emerald-600 px-8 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50 flex items-center gap-2"
              >
                {isProcessingPayment ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Processing Payment...
                  </>
                ) : (
                  <>Pay {money(tpl.price)} & Activate</>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}