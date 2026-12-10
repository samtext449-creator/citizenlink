"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Mail,
  CalendarDays,
  FolderOpen,
  FileSpreadsheet,
  Plus,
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

type ConnState = "checking" | "not_connected" | "pending" | "connected" | "reconnect" | "error";

// --------------------------------------------------
// Gmail detail: Connection ONLY (No inbox fetch)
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
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check if we just came back from Google OAuth
    let waiting = false;
    try {
      waiting = sessionStorage.getItem(PENDING_KEY) === "1";
    } catch {}

    if (waiting) {
      setConn("connected");
      onConnectStatusChange(true);
      try { sessionStorage.removeItem(PENDING_KEY); } catch {}
    } else {
      // We rely on localStorage from the parent to know if it's connected
      setConn("connected"); 
    }
  }, [onConnectStatusChange]);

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
        </div>
      )}

      {conn === "connected" && (
        <div className="mt-8 rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 text-center">
          <CheckCircle2 size={32} className="mx-auto text-emerald-500 mb-3" />
          <h3 className="text-lg font-semibold text-slate-900">Gmail is connected</h3>
          <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto">
            Solora AI now has permission to read your emails. You can go back to the chat and ask it to fetch emails for you.
          </p>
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
  
  // Persist connection state in localStorage so it survives page refreshes
  const [isGmailConnected, setIsGmailConnected] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("gmail_connected") === "true";
    }
    return false;
  });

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

  const handleConnectStatusChange = (connected: boolean) => {
    setIsGmailConnected(connected);
    if (typeof window !== "undefined") {
      if (connected) {
        localStorage.setItem("gmail_connected", "true");
      } else {
        localStorage.removeItem("gmail_connected");
      }
    }
  };

  const list = useMemo(
    () =>
      PLUGINS.filter((p) =>
        `${p.name} ${p.description}`.toLowerCase().includes(q.trim().toLowerCase())
      ),
    [q]
  );

  const handleUninstall = (id: string) => {
    if (id === "gmail") {
      handleConnectStatusChange(false);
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
          onConnectStatusChange={handleConnectStatusChange}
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
                            <div className="relative" ref={menuRef}>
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