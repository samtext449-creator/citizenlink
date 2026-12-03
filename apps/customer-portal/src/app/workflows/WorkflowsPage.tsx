"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useProfileGate } from "../../components/ProfileGate";
import {
  AlertCircle,
  ArrowRight,
  ArrowUp,
  Bookmark,
  Calculator,
  Database,
  GitBranch,
  Monitor,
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
  Home as HomeIcon,
  Landmark,
  Loader,
  Loader2,
  Lock,
  Mail,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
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
  { id: "nil", name: "Automate Nil Returns", service: "Nil Returns", price: 200, schedule: "Monthly · due by the 20th", obligation: "Nil Returns", description: "Automate monthly nil return filing for taxpayers with no income to declare.", keywords: ["nil", "nil return", "nil returns", "no income", "zero income", "monthly return"], source: { label: "Confirm no income", desc: "Confirms there is no income to declare for the period.", icon: FileText } },
  { id: "tot", name: "Automate Turnover Tax", service: "Turnover Tax", price: 300, schedule: "Monthly · due by the 20th", obligation: "Turnover Tax", description: "Manage turnover tax filing for eligible small businesses.", keywords: ["turnover", "tot", "sales tax", "small business"], source: { label: "Read sales sheet", desc: "Reads your monthly sales from your sales sheet.", icon: FileSpreadsheet } },
  { id: "paye", name: "Automate PAYE", service: "PAYE", price: 400, schedule: "Monthly · due by the 9th", obligation: "PAYE", description: "Automate PAYE returns for your employees.", keywords: ["paye", "payroll", "employee", "employees", "salary", "salaries"], source: { label: "Read payroll sheet", desc: "Reads employee pay from your payroll sheet.", icon: FileSpreadsheet } },
  { id: "vat", name: "Automate VAT", service: "VAT", price: 600, schedule: "Monthly · due by the 20th", obligation: "VAT", description: "Prepare and submit VAT returns on schedule.", keywords: ["vat", "value added", "purchases"], source: { label: "Read sales & purchases", desc: "Reads sales and purchase records for the period.", icon: FileSpreadsheet } },
  { id: "itr", name: "Automate Income Tax", service: "Income Tax", price: 250, schedule: "Annual · due by 30 June", obligation: "Income Tax", description: "File your annual Individual Income Tax return.", keywords: ["income tax", "itr", "annual return", "individual", "p9"], source: { label: "Gather income documents", desc: "Collects your P9 and other income documents.", icon: FileText } },
  { id: "mri", name: "Automate Rental Income", service: "Rental Income", price: 250, schedule: "Monthly · due by the 20th", obligation: "Rental Income", description: "File Monthly Rental Income tax for your properties.", keywords: ["rent", "rental", "mri", "landlord", "property", "tenant", "tenants"], source: { label: "Read rent records", desc: "Reads rent collected from your rent records.", icon: FileSpreadsheet } },
  { id: "wht", name: "Automate Withholding Tax", service: "Withholding Tax", price: 350, schedule: "Monthly · due by the 20th", obligation: "Withholding Tax", description: "Compute and file Withholding Tax on payments to suppliers.", keywords: ["withholding", "wht", "supplier", "suppliers"], source: { label: "Read supplier payments", desc: "Reads payments made to suppliers in the period.", icon: FileSpreadsheet } },
  { id: "cit", name: "Automate Corporation Tax", service: "Corporation Tax", price: 700, schedule: "Quarterly · due on the 20th", obligation: "Corporation Tax", description: "Manage Corporation Tax instalments for your company.", keywords: ["corporation", "corporate", "company", "instalment", "installment", "cit"], source: { label: "Read company accounts", desc: "Reads your company accounts to estimate the instalment.", icon: FileSpreadsheet } },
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
const ACCENT = "#0E8A63"; // green used for the headline word and send button
const ACCENT_SOFT = "#A9D3C4"; // prompt box outline

const QUICK_PROMPTS = [
  "File my monthly nil returns",
  "Automate rental income tax",
  "Calculate VAT from my sales",
];

// --------------------------------------------------
// Solora AI backend (same logic as the TaxFlow assistant)
// --------------------------------------------------

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_SOLARA_API_URL || "https://xecoflow-2gen.onrender.com"
).replace(/\/+$/, "");

const THREADS_STORAGE_KEY = "solora_workspace_threads";

type AgentAction = { label: string; page: string };

type Msg = {
  id: string;
  role: "user" | "assistant";
  text: string;
  actions?: AgentAction[];
  seconds?: number;
};

type Thread = {
  id: string;
  title: string;
  sessionId: string | null;
  messages: Msg[];
};

type AgentReply = { text: string; actions?: AgentAction[]; agent?: string; model?: string };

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

interface ChatResult {
  reply: AgentReply;
  newSessionId?: string;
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

async function sendChatMessage(message: string, sessionId: string): Promise<AgentReply> {
  const response = await fetch(`${API_BASE_URL}/api/guest/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ sessionId, message }),
  });

  const result = await readApiResponse<{
    sessionId?: string;
    message?: string;
    agent?: string;
    model?: string;
    provider?: string;
    actions?: AgentAction[];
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
    actions: result.data.actions,
  };
}

// Retries once with a fresh session if the old one expired (404)
async function askAgent(message: string, sessionId: string): Promise<ChatResult> {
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
// Typing headline (plays on page load / refresh / returning home)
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
      {/* invisible full text reserves the space so the layout doesn't jump while typing */}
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
// Prompt box (used on Home and inside a chat)
// --------------------------------------------------

function PromptBox({
  value,
  onChange,
  onSubmit,
  disabled,
  placeholder,
  rows = 3,
  inputRef,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  placeholder: string;
  rows?: number;
  inputRef?: React.RefObject<HTMLTextAreaElement>;
}) {
  return (
    <div
      className="rounded-2xl bg-[#FCFCFC] transition-colors focus-within:border-[#0E8A63]"
      style={{ border: `2px solid ${ACCENT_SOFT}` }}
    >
      <textarea
        ref={inputRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            onSubmit();
          }
        }}
        rows={rows}
        placeholder={placeholder}
        className="block w-full resize-none bg-transparent px-4 pt-3.5 text-[15px] text-slate-800 outline-none placeholder:text-[#94A3B8]"
      />
      <div className="flex justify-end px-3 pb-3">
        <button
          onClick={onSubmit}
          disabled={disabled || !value.trim()}
          aria-label="Send"
          className="flex h-8 w-8 items-center justify-center rounded-full text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          style={{ backgroundColor: ACCENT }}
        >
          {disabled ? <Loader2 size={15} className="animate-spin" /> : <ArrowUp size={16} />}
        </button>
      </div>
    </div>
  );
}

// --------------------------------------------------
// Rich text for assistant replies (bullets, numbers, **bold**)
// --------------------------------------------------

function inline(s: string) {
  return s.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
    p.startsWith("**") && p.endsWith("**") && p.length > 4 ? (
      <strong key={i} className="font-semibold">{p.slice(2, -2)}</strong>
    ) : (
      p
    )
  );
}

function RichText({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  const cur: { v: { ordered: boolean; items: string[] } | null } = { v: null };

  const flush = () => {
    const l = cur.v;
    if (!l) return;
    const Tag = l.ordered ? "ol" : "ul";
    out.push(
      <Tag key={out.length} className={`${l.ordered ? "list-decimal" : "list-disc"} space-y-1 pl-5`}>
        {l.items.map((it, i) => (<li key={i}>{inline(it)}</li>))}
      </Tag>
    );
    cur.v = null;
  };

  text.split("\n").forEach((line) => {
    const b = line.match(/^\s*[-*•]\s+(.*)$/);
    const n = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (b || n) {
      const ordered = !!n;
      const item = (n ?? b)![1];
      if (cur.v && cur.v.ordered !== ordered) flush();
      if (!cur.v) cur.v = { ordered, items: [] };
      cur.v.items.push(item);
    } else {
      flush();
      if (line.trim()) out.push(<p key={out.length}>{inline(line)}</p>);
    }
  });
  flush();

  return <div className="space-y-3">{out}</div>;
}

// --------------------------------------------------
// Which tax automation is this conversation about?
// --------------------------------------------------

type Tpl = (typeof TEMPLATES)[number];

function matchTemplate(text: string): Tpl | null {
  const q = text.toLowerCase();
  let best: Tpl | null = null;
  let bestScore = 0;
  for (const t of TEMPLATES) {
    let score = 0;
    if (q.includes(t.service.toLowerCase())) score += 3;
    for (const k of t.keywords) {
      const re = new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`);
      if (re.test(q)) score += 2;
    }
    if (score > bestScore) {
      best = t;
      bestScore = score;
    }
  }
  return best;
}

// Latest user message that names a tax wins, then Solora's own replies
function detectTemplate(msgs: Msg[]): Tpl | null {
  for (const role of ["user", "assistant"] as const) {
    for (let i = msgs.length - 1; i >= 0; i--) {
      if (msgs[i].role !== role) continue;
      const t = matchTemplate(msgs[i].text);
      if (t) return t;
    }
  }
  return null;
}

// --------------------------------------------------
// Workflow design (Editor tab)
// --------------------------------------------------

type FlowNode = {
  id: string;
  kind: "trigger" | "step" | "agent";
  label: string;
  desc: string;
  icon: React.ElementType;
  cx: number;
  cy: number;
  w: number;
  h: number;
};

const AGENT_TOOLS: { label: string; icon: React.ElementType }[] = [
  { label: "Tax calculator", icon: Calculator },
  { label: "KRA iTax lookup", icon: Landmark },
  { label: "Documents", icon: FileText },
  { label: "Memory", icon: Database },
];

function buildFlow(tpl: Tpl) {
  const S = 64;
  const nodes: FlowNode[] = [
    { id: "trigger", kind: "trigger", label: "Filing schedule", desc: `Starts the workflow automatically. ${tpl.schedule}.`, icon: CalendarClock, cx: 90, cy: 190, w: S, h: S },
    { id: "data", kind: "step", label: tpl.source.label, desc: tpl.source.desc, icon: tpl.source.icon, cx: 270, cy: 110, w: S, h: S },
    { id: "ai", kind: "agent", label: `Prepare ${tpl.service}`, desc: "Solara AI reads the data, works out the return and checks it before anything is filed.", icon: WorkflowIcon, cx: 500, cy: 190, w: 190, h: S },
    { id: "check", kind: "step", label: "Ready to file?", desc: "Continues only when the return passes checks and filing is authorized.", icon: GitBranch, cx: 740, cy: 190, w: S, h: S },
    { id: "file", kind: "step", label: "File on KRA iTax", desc: `Submits the ${tpl.service} return using your verified KRA PIN.`, icon: Landmark, cx: 920, cy: 110, w: S, h: S },
    { id: "email", kind: "step", label: "Email receipt", desc: "Sends you the acknowledgement receipt.", icon: Mail, cx: 920, cy: 270, w: S, h: S },
    { id: "save", kind: "step", label: "Save receipt", desc: "Stores the receipt on your Documents page.", icon: FileText, cx: 1100, cy: 110, w: S, h: S },
  ];
  const edges: [string, string][] = [
    ["trigger", "data"],
    ["data", "ai"],
    ["ai", "check"],
    ["check", "file"],
    ["check", "email"],
    ["file", "save"],
  ];
  return { nodes, edges, w: 1190, h: 370 };
}

function FlowCanvas({ tpl }: { tpl: Tpl }) {
  const flow = useMemo(() => buildFlow(tpl), [tpl]);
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

  useEffect(() => setSel(null), [tpl.id]);

  const byId = Object.fromEntries(flow.nodes.map((n) => [n.id, n]));
  const selected = sel ? byId[sel] : null;
  const agent = byId["ai"];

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
              {AGENT_TOOLS.map((_, i) => {
                const x = agent.cx - 63 + i * 42;
                const y = agent.cy + agent.h / 2;
                return (
                  <g key={i}>
                    <line x1={x} y1={y} x2={x} y2={y + 30} stroke="#BDBDC2" strokeWidth={2} />
                    <rect x={x - 4} y={y - 4} width={8} height={8} fill="#6B6B72" transform={`rotate(45 ${x} ${y})`} />
                  </g>
                );
              })}
            </svg>

            {flow.nodes.map((n) => {
              const Icon = n.icon;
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

            {AGENT_TOOLS.map((t, i) => {
              const Icon = t.icon;
              const x = agent.cx - 63 + i * 42;
              const y = agent.cy + agent.h / 2 + 30;
              return (
                <span
                  key={t.label}
                  title={t.label}
                  className="absolute flex h-6 w-6 items-center justify-center rounded"
                  style={{ left: x - 12, top: y, backgroundColor: "#EFEFF1", color: MUTED }}
                >
                  <Icon size={13} />
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {selected && (
        <div className="absolute bottom-4 left-4 max-w-[340px] rounded-lg bg-white p-4 shadow-lg" style={{ border: `1px solid ${LINE}` }}>
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-semibold" style={{ color: INK }}>{selected.label}</p>
            <button onClick={() => setSel(null)} aria-label="Close" style={{ color: MUTED }}><X size={14} /></button>
          </div>
          <p className="mt-1 text-[13px] leading-relaxed" style={{ color: MUTED }}>{selected.desc}</p>
        </div>
      )}
    </div>
  );
}

// --------------------------------------------------
// Preview tab: plain summary of the automation Solora identified
// --------------------------------------------------

function PreviewPane({ tpl, onSetup }: { tpl: Tpl; onSetup: () => void }) {
  const steps = buildFlow(tpl).nodes.map((n) => n.label);
  return (
    <div className="flex-1 overflow-y-auto" style={{ backgroundColor: "#FAFAFA" }}>
      <div className="mx-auto max-w-[620px] px-6 py-10">
        <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: ACCENT }}>Automation</p>
        <h2 className="mt-1 text-2xl font-semibold" style={{ color: INK }}>{tpl.name}</h2>
        <p className="mt-2 text-sm leading-relaxed" style={{ color: MUTED }}>{tpl.description}</p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          {[
            ["Schedule", tpl.schedule],
            ["Service fee", money(tpl.price)],
            ["Needs", `KRA PIN registered for ${tpl.obligation}`],
            ["Filing", "Authorized by you. Manual filing isn't supported."],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg bg-white p-3.5" style={{ border: `1px solid ${LINE}` }}>
              <p className="text-xs" style={{ color: MUTED }}>{k}</p>
              <p className="mt-1 text-sm font-medium" style={{ color: INK }}>{v}</p>
            </div>
          ))}
        </div>

        <h3 className="mt-8 text-sm font-semibold" style={{ color: INK }}>What it does</h3>
        <ol className="mt-3 space-y-2">
          {steps.map((s, i) => (
            <li key={s} className="flex items-center gap-3 text-sm" style={{ color: "#2A2F3A" }}>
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

function EmptyPane({ editor }: { editor: boolean }) {
  return (
    <div className="flex flex-1 items-center justify-center px-6" style={{ backgroundColor: "#FAFAFA" }}>
      <div className="text-center">
        {editor ? <WorkflowIcon size={26} className="mx-auto" style={{ color: MUTED }} /> : <Monitor size={26} className="mx-auto" style={{ color: MUTED }} />}
        <p className="mx-auto mt-3 max-w-xs text-sm" style={{ color: MUTED }}>
          {editor
            ? "Your workflow design appears here once Solora knows which tax you want to automate."
            : "The automation summary appears here once Solora knows which tax you want to automate."}
        </p>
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

function BuildingPane() {
  return (
    <div className="flex flex-1 items-center justify-center px-6" style={{ backgroundColor: "#FAFAFA" }}>
      <div className="text-center">
        <Loader size={22} className="mx-auto animate-spin" style={{ color: ACCENT }} />
        <p className="mt-4 text-[15px] font-medium" style={{ color: INK }}>Building your workflow</p>
        <p className="mx-auto mt-1 max-w-xs text-[13px]" style={{ color: MUTED }}>
          The design appears here once Solora has worked out what to automate.
        </p>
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
  userName = "Sam",
}: {
  onGoToPricing?: () => void;
  onLinkPin?: () => void;
  /** Called when Solora returns an action that points to another TaxFlow page */
  onNavigate?: (page: string) => void;
  /** Called by "Back to TaxFlow" in the sidebar (falls back to onNavigate("Overview")) */
  onExit?: () => void;
  userName?: string;
}) {
  const { ensureApproved } = useProfileGate();

  // "SAMUEL" -> "Samuel"
  const displayName = userName.charAt(0).toUpperCase() + userName.slice(1).toLowerCase();

  // --- workspace / layout ---
  const [sidebarOpen, setSidebarOpen] = useState(true); // true = full sidebar, false = icon rail
  const [pane, setPane] = useState<Pane>("editor");
  const [mobileChat, setMobileChat] = useState(true);
  const [view, setView] = useState<"home" | "chat">("home");
  const [search, setSearch] = useState("");

  // --- chat ---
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

  // --- workflows (unchanged section) ---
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
  const tpl = active ? detectTemplate(active.messages) : null;
  const activeSince = active ? pendingSince[active.id] : undefined;
  const building = !!active && pending && !active.messages.some((m) => m.role === "assistant");

  // Restore saved chats after refresh; start with the sidebar closed on small screens
  useEffect(() => {
    if (window.innerWidth < 768) setSidebarOpen(false);
    try {
      const saved = sessionStorage.getItem(THREADS_STORAGE_KEY);
      if (saved) setThreads(JSON.parse(saved));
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
    if (view === "chat") endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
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

  // ---- Chat actions ----
  function patchThread(id: string, fn: (t: Thread) => Thread) {
    setThreads((ts) => ts.map((t) => (t.id === id ? fn(t) : t)));
  }

  async function send(text: string, threadId: string) {
    const trimmed = text.trim();
    if (!trimmed || pendingRef.current.has(threadId)) return;

    pendingRef.current.add(threadId);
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
          { id: uid(), role: "assistant", text: result.reply.text, actions: result.reply.actions, seconds: elapsed() },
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

  // Start a brand-new conversation from the home prompt
  function startChat(text: string) {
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
    send(t, id);
  }

  function submitChatInput() {
    if (!active || pending || !chatInput.trim()) return;
    const text = chatInput;
    setChatInput("");
    send(text, active.id);
  }

  function goHome() {
    setView("home");
    setActiveId(null);
    if (window.innerWidth >= 768) setSidebarOpen(true);
    setTimeout(() => homePromptRef.current?.focus(), 50);
  }

  function openThread(id: string) {
    setActiveId(id);
    setView("chat");
    setSidebarOpen(false);
    setMobileChat(true);
  }

  function deleteThread(id: string) {
    setThreads((ts) => ts.filter((t) => t.id !== id));
    if (id === activeId) goHome();
  }

  function runAction(action: AgentAction) {
    if (action.page === "Workflows") {
      goHome();
      return;
    }
    if (onNavigate) onNavigate(action.page);
    else setNotice(`Open ${action.page} from the TaxFlow menu.`);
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

  // ---- Workflow setup actions ----
  function startSetup(templateId: string, wf?: WorkflowItem) {
    // Profile must be complete and approved before creating or activating a workflow
    if (!ensureApproved()) return;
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
    { label: "Home", icon: HomeIcon, active: view === "home", onClick: goHome },
    { label: "Templates", icon: Bookmark, active: false, onClick: scrollToRail },
    { label: "My workflows", icon: WorkflowIcon, active: false, onClick: scrollToWorkflows },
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

      {/* ---------------- Mobile backdrop ---------------- */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-10 bg-black/30 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* ---------------- Sidebar: full, or collapsed to an icon rail ---------------- */}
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
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-sm font-medium transition hover:bg-slate-100"
              style={{ color: INK }}
            >
              <Plus size={16} /> New chat
            </button>

            <div className="mt-2 flex items-center gap-2 rounded-md px-2.5 py-2" style={{ border: `1px solid ${LINE}` }}>
              <SearchIcon size={15} style={{ color: MUTED }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search chats"
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#94A3B8]"
                style={{ color: INK }}
              />
            </div>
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
          <RailBtn icon={SquarePen} label="New chat" onClick={goHome} />
          <RailBtn icon={SearchIcon} label="Search chats" onClick={() => setSidebarOpen(true)} />
          <div className="my-2 h-px w-6" style={{ backgroundColor: LINE }} />
          <RailBtn icon={HomeIcon} label="Home" onClick={goHome} />
          <RailBtn icon={FolderOpen} label="My workflows" onClick={scrollToWorkflows} />
          <RailBtn icon={Bookmark} label="Templates" onClick={scrollToRail} />
          <div className="flex-1" />
          <RailBtn icon={ChevronLeft} label="Back to TaxFlow" onClick={exitWorkspace} />
          <span className="mt-1 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white" style={{ backgroundColor: "#0B5D43" }}>
            {userName.charAt(0).toUpperCase()}
          </span>
        </aside>
      )}

      {/* ---------------- Main ---------------- */}
      <main className="relative flex min-w-0 flex-1 flex-col">
        {/* ======== CHAT + PREVIEW/EDITOR (split screen) ======== */}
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

              <div className="flex items-center gap-0.5 rounded-lg p-1" style={{ backgroundColor: "#F1F3F5" }}>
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
                {tpl && (
                  <button
                    onClick={() => startSetup(tpl.id)}
                    className="hidden items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-semibold text-white transition hover:opacity-90 sm:inline-flex"
                    style={{ backgroundColor: "#0B5D43" }}
                  >
                    <CheckCircle2 size={14} /> Activate workflow
                  </button>
                )}
              </div>
            </header>

            <div className="flex min-h-0 flex-1">
              {/* Chat column */}
              <section
                className={`${mobileChat ? "flex" : "hidden"} min-h-0 w-full flex-col bg-white lg:flex lg:w-[400px] lg:shrink-0`}
                style={{ borderRight: `1px solid ${LINE}` }}
              >
                <div className="flex-1 overflow-y-auto">
                  <div className="space-y-5 px-4 py-5">
                    {active.messages.map((m) =>
                      m.role === "user" ? (
                        <div key={m.id} className="flex justify-end">
                          <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-[14px]" style={{ backgroundColor: "#F1F3F5", color: INK }}>
                            {m.text}
                          </div>
                        </div>
                      ) : (
                        <div key={m.id} className="text-[14px] leading-relaxed text-slate-800">
                          {m.seconds && (
                            <p className="mb-2 text-[13px]" style={{ color: MUTED }}>
                              Worked for <strong className="font-semibold" style={{ color: "#334155" }}>{m.seconds}s</strong>
                            </p>
                          )}
                          <RichText text={m.text} />
                          {m.actions && m.actions.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {m.actions.map((a) => (
                                <button
                                  key={a.label}
                                  onClick={() => runAction(a)}
                                  className="inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-[13px] font-semibold text-white transition hover:opacity-90"
                                  style={{ backgroundColor: INK }}
                                >
                                  {a.label} <ArrowRight size={13} />
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    )}

                    {pending && activeSince && <WorkingIndicator since={activeSince} />}
                    <div ref={endRef} />
                  </div>
                </div>

                <div className="px-3 pb-3 pt-1">
                  <PromptBox
                    value={chatInput}
                    onChange={setChatInput}
                    onSubmit={submitChatInput}
                    disabled={pending}
                    placeholder="Ask Solora AI…"
                    rows={2}
                    inputRef={chatPromptRef}
                  />
                  <p className="mt-2 text-center text-[11px]" style={{ color: MUTED }}>
                    Solora AI can make mistakes. Check important details.
                  </p>
                </div>
              </section>

              {/* Preview / Editor column */}
              <section className={`${mobileChat ? "hidden" : "flex"} min-h-0 min-w-0 flex-1 flex-col lg:flex`}>
                {building ? (
                  <BuildingPane />
                ) : !tpl ? (
                  <EmptyPane editor={pane === "editor"} />
                ) : pane === "editor" ? (
                  <FlowCanvas tpl={tpl} />
                ) : (
                  <PreviewPane tpl={tpl} onSetup={() => startSetup(tpl.id)} />
                )}
              </section>
            </div>
          </div>
        )}

        {/* ======== HOME VIEW ======== */}
        {view === "home" && (
          <div className="flex-1 overflow-y-auto">
            <div className="mx-auto max-w-[1000px] space-y-14 px-6 pb-16">
              {/* Hero */}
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
                      onSubmit={() => startChat(prompt)}
                      placeholder="Ask Solora AI to set up a tax automation…"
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

              {notice && (
                <div className="mx-auto flex max-w-[700px] items-center justify-between gap-3 rounded-md px-4 py-3 text-sm" style={{ backgroundColor: "#EEF3EF", border: "1px solid #D5E2D8", color: "#1E4D36" }}>
                  <span className="flex items-center gap-2"><CheckCircle2 size={16} className="shrink-0" />{notice}</span>
                  <button onClick={() => setNotice(null)} aria-label="Dismiss"><X size={15} /></button>
                </div>
              )}

              {/* ---------------- Made for your obligations (carousel) — unchanged ---------------- */}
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

              {/* ---------------- Your workflows — unchanged ---------------- */}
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

// --------------------------------------------------
// Setup Page Component (Full Screen Overlay) - unchanged
// --------------------------------------------------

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

  // --- STEP 2 STATE (KRA) ---
  const [accountType, setAccountType] = useState<"individual" | "business">("individual");
  const [pinInput, setPinInput] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [hasVerified, setHasVerified] = useState(false);
  const [verifiedData, setVerifiedData] = useState<any>(null);
  const [pinError, setPinError] = useState<string | null>(null);

  // --- STEP 3 STATE (PAYMENT) ---
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // Derived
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
      {/* LEFT SIDEBAR - Progress Nav */}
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

      {/* RIGHT MAIN CONTENT */}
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
          {/* STEP 1 */}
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

          {/* STEP 2 */}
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

          {/* STEP 3 */}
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

        {/* Footer Action Bar */}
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