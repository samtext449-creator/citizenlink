"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUp,
  Loader2,
  Plus,
  Workflow as WorkflowIcon,
  X,
} from "lucide-react";

// --------------------------------------------------
// Solara AI: the agent that follows the user around Taxflow.
// --------------------------------------------------

const INK = "#0B1B36";
const LINE = "#E2E8F0";
const MUTED = "#64748B";
const BORDER = "#CBD5E1";

// Use environment variable for production, fallback to localhost for dev
const API_BASE_URL = process.env.NEXT_PUBLIC_SOLARA_API_URL || "http://localhost:4100";

type AgentAction = { label: string; page: string };
type Msg = { id: number; role: "user" | "assistant"; text: string; actions?: AgentAction[] };
type AgentReply = { 
  text: string; 
  actions?: AgentAction[];
  agent?: string;
  model?: string;
};

interface GuestSession {
  sessionId: string;
  expiresIn: number;
}

// Suggested questions that change with the page the user is on
const PAGE_PROMPTS: Record<string, string[]> = {
  Overview: ["What should I do first?", "How do I automate my nil returns?", "Where do I verify my KRA PIN?"],
  Workflows: ["Which automation fits me?", "How do I set up a workflow?"],
  "My Tax Profile": ["What does my tax status mean?", "Where can I see my obligations?"],
  "KRA Verification": ["How do I find my KRA PIN?", "What does verify KRA PIN do?"],
  "My Submissions": ["Where is my filing receipt?", "Why would a filing fail?"],
  "Linked Accounts": ["How do I link a KRA account?", "Is linking safe?"],
  "My Subscription": ["How do I renew?", "What does my plan include?"],
  Profile: ["How do I change my phone number?", "How do I secure my account?"],
  "Help & Support": ["How do I contact support?"],
};

// --------------------------------------------------
// API Functions
// --------------------------------------------------

async function createGuestSession(): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/api/guest/session`, {
    method: "POST",
  });
  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error("Unable to create guest session");
  }
  return result.data.sessionId;
}

async function askAgent(
  message: string, 
  sessionId: string
): Promise<{ reply: AgentReply; newSessionId?: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/guest/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sessionId,
        message,
      }),
    });

    // Handle expired session (404) by creating a new one and retrying
    if (response.status === 404) {
      console.warn("[Solara AI] Session expired. Creating a new session...");
      const newSessionId = await createGuestSession();
      
      const retryResponse = await fetch(`${API_BASE_URL}/api/guest/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: newSessionId, message }),
      });
      
      const retryResult = await retryResponse.json();
      
      if (!retryResponse.ok || !retryResult.success) {
        throw new Error(retryResult.error?.message || "Failed to process message after session renewal");
      }

      return {
        reply: {
          text: retryResult.data.message,
          agent: retryResult.data.agent,
          model: retryResult.data.model,
        },
        newSessionId,
      };
    }

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.error?.message || result.message || "Solora could not process your message"
      );
    }

    return {
      reply: {
        text: result.data.message,
        agent: result.data.agent,
        model: result.data.model,
      },
    };
  } catch (error) {
    console.error("[Solara AI] Error:", error);
    return {
      reply: {
        text: "I'm having trouble connecting right now. Please check your internet connection and try again.",
      },
    };
  }
}

// --------------------------------------------------
// Component
// --------------------------------------------------

export default function SolaraAgent({
  activePage,
  onNavigate,
  userName,
}: {
  activePage: string;
  onNavigate: (page: string) => void;
  userName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  
  const idRef = useRef(0);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 60);
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, pending, open]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function send(text: string) {
    const t = text.trim();
    if (!t || pending) return;

    const userMsg: Msg = { id: ++idRef.current, role: "user", text: t };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setPending(true);

    try {
      // 1. Ensure we have a session
      let currentSessionId = sessionId;
      if (!currentSessionId) {
        currentSessionId = await createGuestSession();
        setSessionId(currentSessionId);
      }

      // 2. Ask the agent
      const result = await askAgent(t, currentSessionId);

      // 3. Handle if a new session was created during the request
      if (result.newSessionId) {
        setSessionId(result.newSessionId);
      }

      // 4. Append response
      setMessages((m) => [
        ...m,
        { 
          id: ++idRef.current, 
          role: "assistant", 
          text: result.reply.text, 
          actions: result.reply.actions 
        },
      ]);
    } catch (error) {
      setMessages((m) => [
        ...m,
        { 
          id: ++idRef.current, 
          role: "assistant", 
          text: "Sorry, something went wrong. Please try again." 
        },
      ]);
    } finally {
      setPending(false);
    }
  }

  function runAction(a: AgentAction) {
    onNavigate(a.page);
    if (typeof window !== "undefined" && window.innerWidth < 640) setOpen(false);
  }

  const prompts = PAGE_PROMPTS[activePage] ?? PAGE_PROMPTS.Overview;

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        aria-label="Open Solara AI"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-90"
        style={{ backgroundColor: INK }}
      >
        <WorkflowIcon size={17} />
        Ask Solara
      </button>
    );
  }

  return (
    <>
      <div className="fixed inset-0 z-[55] bg-black/40 sm:hidden" onClick={() => setOpen(false)} />

      <aside
        role="dialog"
        aria-label="Solara AI"
        className="fixed right-0 top-0 z-[60] flex h-full w-full flex-col bg-white shadow-2xl animate-in slide-in-from-right duration-200 sm:w-[400px]"
        style={{ borderLeft: `1px solid ${LINE}` }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: `1px solid ${LINE}` }}>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded" style={{ backgroundColor: INK }}>
              <WorkflowIcon size={13} className="text-white" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-semibold" style={{ color: INK }}>Solara AI</p>
              <p className="text-[11px]" style={{ color: MUTED }}>You are on {activePage}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                setMessages([]);
                setSessionId(null); // Reset session on new chat
              }}
              disabled={messages.length === 0}
              aria-label="New chat"
              title="New chat"
              className="rounded-lg p-2 transition hover:bg-slate-100 disabled:opacity-40"
              style={{ color: MUTED }}
            >
              <Plus size={17} />
            </button>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="rounded-lg p-2 transition hover:bg-slate-100"
              style={{ color: MUTED }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Conversation */}
        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5">
          {messages.length === 0 && (
            <div>
              <h2 className="text-lg font-semibold" style={{ color: INK }}>
                Hi{userName ? ` ${userName}` : ""}, how can I help?
              </h2>
              <p className="mt-1 text-sm" style={{ color: MUTED }}>
                Ask about your tax tasks in Taxflow. Here are some ideas for this page:
              </p>
              <div className="mt-4 flex flex-col gap-2">
                {prompts.map((p) => (
                  <button
                    key={p}
                    onClick={() => send(p)}
                    className="rounded-lg bg-white px-3.5 py-2.5 text-left text-[13px] font-medium transition hover:bg-slate-50"
                    style={{ border: `1px solid ${BORDER}`, color: INK }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) =>
            m.role === "user" ? (
              <div key={m.id} className="flex justify-end">
                <div
                  className="max-w-[85%] rounded-lg px-3.5 py-2.5 text-[14px]"
                  style={{ backgroundColor: "#F1F5F9", border: `1px solid ${LINE}`, color: INK }}
                >
                  {m.text}
                </div>
              </div>
            ) : (
              <div key={m.id}>
                <p className="text-[14px] leading-relaxed text-slate-700 whitespace-pre-wrap">{m.text}</p>
                {m.actions && m.actions.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {m.actions.map((a) => (
                      <button
                        key={a.label}
                        onClick={() => runAction(a)}
                        className="inline-flex items-center gap-2 rounded px-3.5 py-2 text-[13px] font-semibold text-white transition hover:opacity-90"
                        style={{ backgroundColor: INK }}
                      >
                        {a.label} <ArrowRight size={14} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          )}

          {pending && (
            <div className="flex items-center gap-2 text-[13px]" style={{ color: MUTED }}>
              <Loader2 size={14} className="animate-spin" /> Thinking…
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Input */}
        <div className="px-4 pb-4 pt-2">
          <div className="rounded-lg bg-white" style={{ border: `2px solid ${INK}` }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              rows={2}
              placeholder="Ask Solara AI"
              className="block w-full resize-none bg-transparent px-3 pt-2.5 text-sm text-slate-800 outline-none placeholder:text-[#94A3B8]"
            />
            <div className="flex justify-end px-2.5 pb-2.5">
              <button
                onClick={() => send(input)}
                disabled={pending || !input.trim()}
                aria-label="Send"
                className="flex h-7 w-7 items-center justify-center rounded text-white transition disabled:cursor-not-allowed disabled:bg-[#E2E8F0] disabled:text-[#94A3B8]"
                style={{ backgroundColor: INK }}
              >
                <ArrowUp size={15} />
              </button>
            </div>
          </div>
          <p className="mt-2 text-center text-[11px]" style={{ color: MUTED }}>
            Solara AI can make mistakes. Check important details.
          </p>
        </div>
      </aside>
    </>
  );
}