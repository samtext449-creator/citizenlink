"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Mail,
  CalendarDays,
  FolderOpen,
  FileSpreadsheet,
  Inbox,
  Plus,
  RefreshCw,
  Search as SearchIcon,
  MoreHorizontal,
} from "lucide-react";

// --------------------------------------------------
// Config
// --------------------------------------------------

const API_BASE_URL = "/api/solora";

const INK = "#0B1B36";
const LINE = "#E2E8F0";
const MUTED = "#64748B";
const ACCENT = "#0E8A63";
const PENDING_KEY = "solora_gmail_pending";

type PluginDef = {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  tint: string;
  available: boolean;
};

const PLUGINS: PluginDef[] = [
  {
    id: "gmail",
    name: "Gmail",
    description: "Read and manage Gmail",
    icon: Mail,
    tint: "#DC2626",
    available: true,
  },
  {
    id: "drive",
    name: "Google Drive",
    description: "Drive, Docs, Sheets or Slides",
    icon: FolderOpen,
    tint: "#D97706",
    available: false,
  },
  {
    id: "sheets",
    name: "Google Sheets",
    description: "Read sales and payroll sheets",
    icon: FileSpreadsheet,
    tint: "#16A34A",
    available: false,
  },
  {
    id: "calendar",
    name: "Google Calendar",
    description: "Manage Google Calendar events",
    icon: CalendarDays,
    tint: "#2563EB",
    available: false,
  },
  {
    id: "outlook",
    name: "Outlook Email",
    description: "Triage Outlook inboxes",
    icon: Mail,
    tint: "#0369A1",
    available: false,
  },
];

// --------------------------------------------------
// Gmail API
// --------------------------------------------------

export interface GmailMessageSummary {
  id: string;
  threadId: string;
  from: string;
  to: string;
  subject: string;
  date: string;
  snippet: string;
}

class GmailError extends Error {
  constructor(
    public status: number,
    public code: string
  ) {
    super(code);
    this.name = "GmailError";
  }
}

async function parse(res: Response) {
  let body: any = null;

  try {
    body = await res.json();
  } catch {
    // Response was not valid JSON.
  }

  if (!res.ok || !body?.success) {
    const code =
      typeof body?.error === "string"
        ? body.error
        : body?.error?.code || body?.message || "UNKNOWN";

    throw new GmailError(res.status, code);
  }

  return body;
}

async function startGmailAuthorization(): Promise<string> {
  const res = await fetch(`${API_BASE_URL}/plugins/gmail/authorize`, {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    cache: "no-store",
  });

  const body = await parse(res);

  if (typeof body.authorizationUrl !== "string") {
    throw new GmailError(502, "GMAIL_AUTHORIZATION_FAILED");
  }

  return body.authorizationUrl;
}

async function fetchGmailMessages(
  maxResults: number,
  query?: string
): Promise<GmailMessageSummary[]> {
  const params = new URLSearchParams({
    maxResults: String(maxResults),
  });

  if (query?.trim()) {
    params.set("query", query.trim());
  }

  const res = await fetch(
    `${API_BASE_URL}/plugins/gmail/messages?${params.toString()}`,
    {
      method: "GET",
      credentials: "same-origin",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    }
  );

  const body = await parse(res);

  return Array.isArray(body.data?.messages) ? body.data.messages : [];
}

// --------------------------------------------------
// Helpers
// --------------------------------------------------

function senderName(from?: string) {
  if (!from) return "Unknown sender";
  const m = from.match(/^\s*"?([^"<]+?)"?\s*<([^>]+)>/);
  return (m?.[1] || m?.[2] || from).trim();
}

function senderEmail(from?: string) {
  const m = from?.match(/<([^>]+)>/);
  return m?.[1] || (from?.includes("@") ? from : "");
}

function formatDate(raw?: string) {
  if (!raw) return "";
  const d = new Date(raw);
  if (isNaN(d.getTime())) return "";

  const now = new Date();
  return d.toDateString() === now.toDateString()
    ? d.toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString("en-KE", {
        day: "numeric",
        month: "short",
        year: d.getFullYear() === now.getFullYear() ? undefined : "numeric",
      });
}

type ConnState = "checking" | "not_connected" | "pending" | "connected" | "reconnect" | "error";

// --------------------------------------------------
// Gmail detail: connection + inbox
// --------------------------------------------------

function GmailDetail({
  onSessionExpired,
  onBack,
  onConnectStatusChange,
}: {
  onSessionExpired?: () => void;
  onBack: () => void;
  onConnectStatusChange: (connected: boolean) => void;
}) {
  const [conn, setConn] = useState<ConnState>("checking");
  const [messages, setMessages] = useState<GmailMessageSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [open, setOpen] = useState<GmailMessageSummary | null>(null);

  const load = useCallback(
    async (q: string) => {
      setLoading(true);
      setError(null);

      try {
        const list = await fetchGmailMessages(15, q);
        setMessages(list);
        setConn("connected");
        onConnectStatusChange(true);

        try {
          sessionStorage.removeItem(PENDING_KEY);
        } catch {}
      } catch (e) {
        const status = e instanceof GmailError ? e.status : 0;
        setMessages([]);

        if (status === 401) {
          setConn("error");
          setError("Your session has expired. Please sign in again.");
          onSessionExpired?.();
          return;
        }

        if (status === 404) {
          let waiting = false;
          try {
            waiting = sessionStorage.getItem(PENDING_KEY) === "1";
          } catch {}
          setConn(waiting ? "pending" : "not_connected");
          onConnectStatusChange(false);
        } else if (status === 403) {
          setConn("reconnect");
          setError("Gmail access has expired or been revoked. Please reconnect.");
          onConnectStatusChange(false);
        } else if (status === 400) {
          setError("That search could not be used. Try a different one.");
        } else if (status === 409) {
          setConn("error");
          setError("There is a problem with your Gmail connection. Please report it to support.");
        } else {
          setConn((c) => (c === "connected" ? c : "error"));
          setError("Unable to load your Gmail messages. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    },
    [onSessionExpired, onConnectStatusChange]
  );

  useEffect(() => {
    load("");
    return () => setMessages([]);
  }, [load]);

  async function connect() {
    setConnecting(true);
    setError(null);

    try {
      const url = await startGmailAuthorization();
      try {
        sessionStorage.setItem(PENDING_KEY, "1");
      } catch {}
      window.location.assign(url);
    } catch (e) {
      if (e instanceof GmailError && e.status === 401) {
        setConn("error");
        setError("Your session has expired. Please sign in again.");
        onSessionExpired?.();
      } else {
        setError("Unable to connect Gmail. Please try again.");
      }
      setConnecting(false);
    }
  }

  function submitSearch() {
    setActiveQuery(query);
    setOpen(null);
    load(query);
  }

  const statusLabel: Record<ConnState, string> = {
    checking: "Checking connection…",
    not_connected: "Not connected",
    pending: "Waiting for Google authorization",
    connected: "Gmail connected",
    reconnect: "Access expired or revoked",
    error: "Unable to connect Gmail",
  };

  const needsConnect = conn === "not_connected" || conn === "pending" || conn === "reconnect";

  return (
    <div className="mx-auto w-full max-w-[860px] px-6 py-8">
      <button
        onClick={onBack}
        className="mb-5 inline-flex items-center gap-1.5 text-sm transition hover:text-slate-900"
        style={{ color: MUTED }}
      >
        <ArrowLeft size={15} /> Plugins
      </button>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span
            className="flex h-12 w-12 items-center justify-center rounded-xl bg-white"
            style={{ border: `1px solid ${LINE}` }}
          >
            <Mail size={24} style={{ color: "#DC2626" }} />
          </span>

          <div>
            <h1 className="text-xl font-semibold" style={{ color: INK }}>
              Gmail
            </h1>
            <p
              className="mt-0.5 flex items-center gap-1.5 text-[13px]"
              style={{ color: conn === "connected" ? ACCENT : MUTED }}
            >
              {conn === "connected" ? (
                <CheckCircle2 size={13} />
              ) : conn === "checking" ? (
                <Loader2 size={13} className="animate-spin" />
              ) : null}
              {statusLabel[conn]}
            </p>
          </div>
        </div>

        {needsConnect && (
          <button
            onClick={connect}
            disabled={connecting}
            className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
            style={{ backgroundColor: INK }}
          >
            {connecting && <Loader2 size={14} className="animate-spin" />}
            {conn === "reconnect"
              ? "Reconnect Gmail"
              : conn === "pending"
              ? "Try Google authorization again"
              : "Connect Gmail"}
          </button>
        )}
      </div>

      {needsConnect && (
        <p className="mt-5 max-w-[560px] text-sm leading-relaxed" style={{ color: MUTED }}>
          {conn === "reconnect"
            ? "Solora no longer has permission to read your Gmail. Reconnect to give access again."
            : "Connect Gmail so Solora can read your inbox, for example to find receipts and tax notices. Google sign-in happens securely on Google's page. Solora never sees your password."}
        </p>
      )}

      {error && (
        <div className="mt-5 flex items-center justify-between gap-3 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
          <span className="flex items-center gap-2">
            <AlertCircle size={15} className="shrink-0" />
            {error}
          </span>
          <button onClick={() => load(activeQuery)} className="font-semibold underline">
            Retry
          </button>
        </div>
      )}

      {conn === "connected" && (
        <div className="mt-7">
          <div className="flex items-center gap-2">
            <div
              className="flex flex-1 items-center gap-2 rounded-md bg-white px-3 py-2"
              style={{ border: `1px solid ${LINE}` }}
            >
              <SearchIcon size={15} style={{ color: MUTED }} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submitSearch()}
                placeholder="Search mail, e.g. from:kra.go.ke"
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#94A3B8]"
                style={{ color: INK }}
              />
            </div>

            <button
              onClick={() => load(activeQuery)}
              aria-label="Refresh inbox"
              className="flex h-[38px] w-[38px] items-center justify-center rounded-md bg-white transition hover:bg-slate-50"
              style={{ border: `1px solid ${LINE}`, color: INK }}
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            </button>
          </div>

          <div className="mt-4 overflow-hidden rounded-md bg-white" style={{ border: `1px solid ${LINE}` }}>
            {loading && messages.length === 0 ? (
              <div className="space-y-px">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse p-4">
                    <div className="h-3.5 w-1/3 rounded bg-[#E2E8F0]" />
                    <div className="mt-2.5 h-3 w-3/4 rounded bg-[#E2E8F0]" />
                  </div>
                ))}
              </div>
            ) : messages.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <Inbox size={22} className="mx-auto" style={{ color: MUTED }} />
                <p className="mt-2 text-sm font-semibold" style={{ color: INK }}>
                  {activeQuery ? "No emails match your search" : "Your inbox is empty"}
                </p>
                <p className="mt-1 text-sm" style={{ color: MUTED }}>
                  {activeQuery ? "Try a different sender, subject or keyword." : "New emails will show up here."}
                </p>
              </div>
            ) : (
              messages.map((m, i) => {
                const isOpen = open?.id === m.id;
                return (
                  <div key={m.id} style={i > 0 ? { borderTop: `1px solid ${LINE}` } : undefined}>
                    <button
                      onClick={() => setOpen(isOpen ? null : m)}
                      className={`block w-full px-4 py-3.5 text-left transition hover:bg-[#F8FAFC] ${
                        isOpen ? "bg-[#F8FAFC]" : ""
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="truncate text-sm font-semibold" style={{ color: INK }}>
                          {senderName(m.from)}
                        </span>
                        <span className="shrink-0 text-xs" style={{ color: MUTED }}>
                          {formatDate(m.date)}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[13px] font-medium" style={{ color: "#334155" }}>
                        {m.subject || "(no subject)"}
                      </p>
                      {!isOpen && (
                        <p className="mt-0.5 truncate text-[13px]" style={{ color: MUTED }}>
                          {m.snippet}
                        </p>
                      )}
                    </button>

                    {isOpen && (
                      <div className="px-4 pb-4 text-[13px]" style={{ color: "#334155" }}>
                        <dl className="grid grid-cols-[56px_1fr] gap-y-1">
                          <dt style={{ color: MUTED }}>From</dt>
                          <dd className="break-words">
                            {senderName(m.from)}{" "}
                            {senderEmail(m.from) && (
                              <span style={{ color: MUTED }}>&lt;{senderEmail(m.from)}&gt;</span>
                            )}
                          </dd>
                          <dt style={{ color: MUTED }}>To</dt>
                          <dd className="break-words">{m.to || "—"}</dd>
                          <dt style={{ color: MUTED }}>Date</dt>
                          <dd>{m.date ? new Date(m.date).toLocaleString("en-KE") : "—"}</dd>
                        </dl>
                        <p className="mt-3 whitespace-pre-wrap break-words leading-relaxed">{m.snippet}</p>
                        <p className="mt-3 text-xs" style={{ color: MUTED }}>
                          Preview only. Full message view is coming soon.
                        </p>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// --------------------------------------------------
// Plugins list
// --------------------------------------------------

export default function PluginsPage({
  onSessionExpired,
}: {
  onSessionExpired?: () => void;
}) {
  const [tab, setTab] = useState<"plugins" | "skills">("plugins");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  
  // Track which plugins are "connected" so we can show + or ...
  const [isGmailConnected, setIsGmailConnected] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenu(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const list = useMemo(
    () =>
      PLUGINS.filter((p) =>
        `${p.name} ${p.description}`.toLowerCase().includes(q.trim().toLowerCase())
      ),
    [q]
  );

  const handleUninstall = (id: string) => {
    // In a real app, call your backend revoke endpoint here.
    if (id === "gmail") {
      setIsGmailConnected(false);
      try { sessionStorage.removeItem(PENDING_KEY); } catch {}
    }
    setActiveMenu(null);
  };

  if (selected === "gmail") {
    return (
      <div className="flex-1 overflow-y-auto">
        <GmailDetail
          onSessionExpired={onSessionExpired}
          onBack={() => setSelected(null)}
          onConnectStatusChange={setIsGmailConnected}
        />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-[920px] px-6 py-8">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold" style={{ color: INK }}>
            Plugins
          </h1>

          <div
            className="flex w-full max-w-[300px] items-center gap-2 rounded-full bg-white px-4 py-2"
            style={{ border: `1px solid ${LINE}` }}
          >
            <SearchIcon size={15} style={{ color: MUTED }} />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search plugins"
              className="w-full bg-transparent text-sm outline-none placeholder:text-[#94A3B8]"
              style={{ color: INK }}
            />
          </div>
        </div>

        <div className="mt-5 flex gap-1.5">
          {(["plugins", "skills"] as const).map((id) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className="rounded-full px-4 py-1.5 text-sm font-medium capitalize transition"
              style={
                tab === id ? { backgroundColor: "#F1F3F5", color: INK } : { color: MUTED }
              }
            >
              {id}
            </button>
          ))}
        </div>

        {tab === "skills" ? (
          <p className="mt-10 text-sm" style={{ color: MUTED }}>
            Skills are not available yet.
          </p>
        ) : (
          <>
            <h2 className="mt-7 text-[17px] font-semibold" style={{ color: INK }}>
              Popular
            </h2>

            {list.length === 0 ? (
              <p className="mt-4 text-sm" style={{ color: MUTED }}>
                No plugins match "{q}".
              </p>
            ) : (
              <ul className="mt-3 grid gap-x-12 md:grid-cols-2">
                {list.map((p) => {
                  const Icon = p.icon;
                  const isConnected = p.id === "gmail" ? isGmailConnected : false;

                  return (
                    <li key={p.id} className="relative group">
                      <button
                        onClick={() => p.available && setSelected(p.id)}
                        disabled={!p.available}
                        className="flex w-full items-center gap-3.5 rounded-lg px-2 py-3.5 text-left transition enabled:hover:bg-slate-50 disabled:cursor-default"
                      >
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white"
                          style={{ border: `1px solid ${LINE}` }}
                        >
                          <Icon
                            size={20}
                            style={{
                              color: p.tint,
                              opacity: p.available ? 1 : 0.55,
                            }}
                          />
                        </span>

                        <span className="min-w-0 flex-1">
                          <span
                            className="block text-sm font-semibold"
                            style={{ color: p.available ? INK : MUTED }}
                          >
                            {p.name}
                          </span>
                          <span className="block truncate text-[13px]" style={{ color: MUTED }}>
                            {p.description}
                          </span>
                        </span>
                      </button>

                      {/* Right side Action: Dropdown or Plus */}
                      {p.available && (
                        <div className="absolute right-2 top-1/2 -translate-y-1/2">
                          {isConnected ? (
                            <div className="relative">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveMenu(activeMenu === p.id ? null : p.id);
                                }}
                                className="p-1.5 hover:bg-slate-200 rounded-md transition-colors text-slate-400"
                              >
                                <MoreHorizontal size={18} />
                              </button>

                              {/* Dropdown */}
                              {activeMenu === p.id && (
                                <div className="absolute right-0 top-full mt-1 w-32 bg-white border border-slate-200 rounded-lg shadow-lg z-20 py-1">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleUninstall(p.id);
                                    }}
                                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-slate-50"
                                  >
                                    Uninstall
                                  </button>
                                </div>
                              )}
                            </div>
                          ) : (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelected(p.id);
                              }}
                              className="p-1.5 hover:bg-slate-200 rounded-md transition-colors text-slate-400"
                            >
                              <Plus size={18} />
                            </button>
                          )}
                        </div>
                      )}

                      {!p.available && (
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 shrink-0 text-xs" style={{ color: MUTED }}>
                          Coming soon
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}