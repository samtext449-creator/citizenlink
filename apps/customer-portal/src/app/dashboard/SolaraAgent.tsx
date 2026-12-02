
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
// Solora AI — TaxFlow assistant
// Connected to the live XecoFlow backend.
// --------------------------------------------------

const INK = "#0B1B36";
const LINE = "#E2E8F0";
const MUTED = "#64748B";
const BORDER = "#CBD5E1";

// Production backend. Can be overridden using NEXT_PUBLIC_SOLARA_API_URL.
const API_BASE_URL = (
  process.env.NEXT_PUBLIC_SOLARA_API_URL ||
  "https://xecoflow-2gen.onrender.com"
).replace(/\/+$/, "");

const SESSION_STORAGE_KEY = "solora_guest_session";

type AgentAction = {
  label: string;
  page: string;
};

type Msg = {
  id: number;
  role: "user" | "assistant";
  text: string;
  actions?: AgentAction[];
};

type AgentReply = {
  text: string;
  actions?: AgentAction[];
  agent?: string;
  model?: string;
};

interface ApiResponse<T = any> {
  success?: boolean;
  message?: string;
  error?: {
    message?: string;
    code?: string;
  } | string;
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

// Suggested questions based on the current TaxFlow page.
const PAGE_PROMPTS: Record<string, string[]> = {
  Overview: [
    "What should I do first?",
    "How do I automate my nil returns?",
    "Where do I verify my KRA PIN?",
  ],
  Workflows: [
    "Which automation fits me?",
    "How do I set up a workflow?",
  ],
  "My Tax Profile": [
    "What does my tax status mean?",
    "Where can I see my obligations?",
  ],
  "KRA Verification": [
    "How do I find my KRA PIN?",
    "What does verify KRA PIN do?",
  ],
  "My Submissions": [
    "Where is my filing receipt?",
    "Why would a filing fail?",
  ],
  "Linked Accounts": [
    "How do I link a KRA account?",
    "Is linking safe?",
  ],
  "My Subscription": [
    "How do I renew?",
    "What does my plan include?",
  ],
  Profile: [
    "How do I change my phone number?",
    "How do I secure my account?",
  ],
  "Help & Support": [
    "How do I contact support?",
  ],
};

// --------------------------------------------------
// API helpers
// --------------------------------------------------

async function readApiResponse<T>(
  response: Response
): Promise<ApiResponse<T>> {
  try {
    return await response.json();
  } catch {
    throw new Error(
      `The backend returned an invalid response (HTTP ${response.status}).`
    );
  }
}

function getErrorMessage(result: ApiResponse): string {
  if (typeof result.error === "string") {
    return result.error;
  }

  return (
    result.error?.message ||
    result.message ||
    "Solora could not process your request."
  );
}

// Create a new guest session.
async function createGuestSession(): Promise<GuestSession> {
  const response = await fetch(
    `${API_BASE_URL}/api/guest/session`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        clientId: "solora-web",
        userAgent: "browser",
      }),
    }
  );

  const result = await readApiResponse<GuestSession>(response);

  if (!response.ok || !result.success || !result.data?.sessionId) {
    throw new Error(getErrorMessage(result));
  }

  return result.data;
}

// Send a message to the Solora AI backend.
async function sendChatMessage(
  message: string,
  sessionId: string
): Promise<AgentReply> {
  const response = await fetch(
    `${API_BASE_URL}/api/guest/chat`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        sessionId,
        message,
      }),
    }
  );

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
    throw new Error(
      "Solora returned a successful response without a message."
    );
  }

  return {
    text: result.data.message,
    agent: result.data.agent,
    model: result.data.model,
    actions: result.data.actions,
  };
}

// Handle expired sessions and retry a message once.
async function askAgent(
  message: string,
  sessionId: string
): Promise<ChatResult> {
  try {
    const reply = await sendChatMessage(message, sessionId);

    return { reply };
  } catch (error) {
    const status = (
      error as Error & { status?: number }
    ).status;

    if (status !== 404) {
      throw error;
    }

    console.warn(
      "[Solora] Guest session expired. Creating a replacement session."
    );

    const newSession = await createGuestSession();

    const reply = await sendChatMessage(
      message,
      newSession.sessionId
    );

    return {
      reply,
      newSessionId: newSession.sessionId,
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
  const [sessionReady, setSessionReady] = useState(false);

  const idRef = useRef(0);
  const sessionRef = useRef<string | null>(null);
  const pendingRef = useRef(false);

  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Restore the existing guest session after a page refresh.
  useEffect(() => {
    const savedSession = sessionStorage.getItem(
      SESSION_STORAGE_KEY
    );

    if (savedSession) {
      sessionRef.current = savedSession;
      setSessionId(savedSession);
    }

    setSessionReady(true);
  }, []);

  // Keep state and ref synchronized.
  function updateSession(newSessionId: string | null) {
    sessionRef.current = newSessionId;
    setSessionId(newSessionId);

    if (newSessionId) {
      sessionStorage.setItem(
        SESSION_STORAGE_KEY,
        newSessionId
      );
    } else {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    }
  }

  useEffect(() => {
    if (open) {
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 60);

      return () => window.clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, pending, open]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // ------------------------------------------------
  // Send message
  // ------------------------------------------------

  async function send(text: string) {
    const trimmedText = text.trim();

    if (
      !trimmedText ||
      pendingRef.current ||
      !sessionReady
    ) {
      return;
    }

    pendingRef.current = true;

    const userMessage: Msg = {
      id: ++idRef.current,
      role: "user",
      text: trimmedText,
    };

    setMessages((previous) => [
      ...previous,
      userMessage,
    ]);

    setInput("");
    setPending(true);

    try {
      // Create a guest session if one does not exist.
      let currentSessionId = sessionRef.current;

      if (!currentSessionId) {
        const newSession = await createGuestSession();

        currentSessionId = newSession.sessionId;

        updateSession(currentSessionId);
      }

      // Send the message to the live backend.
      const result = await askAgent(
        trimmedText,
        currentSessionId
      );

      // Update session if the previous session expired.
      if (result.newSessionId) {
        updateSession(result.newSessionId);
      }

      // Display Solora's response.
      setMessages((previous) => [
        ...previous,
        {
          id: ++idRef.current,
          role: "assistant",
          text: result.reply.text,
          actions: result.reply.actions,
        },
      ]);
    } catch (error) {
      console.error("[Solora AI] Request failed:", error);

      const errorMessage =
        error instanceof Error
          ? error.message
          : "An unexpected error occurred.";

      setMessages((previous) => [
        ...previous,
        {
          id: ++idRef.current,
          role: "assistant",
          text: `I'm having trouble connecting to Solora right now. ${errorMessage} Please try again.`,
        },
      ]);
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  }

  // ------------------------------------------------
  // Start a new conversation
  // ------------------------------------------------

  function startNewChat() {
    if (pendingRef.current) return;

    setMessages([]);
    updateSession(null);
    setInput("");
  }

  // ------------------------------------------------
  // Navigation actions
  // ------------------------------------------------

  function runAction(action: AgentAction) {
    onNavigate(action.page);

    if (window.innerWidth < 640) {
      setOpen(false);
    }
  }

  const prompts =
    PAGE_PROMPTS[activePage] ?? PAGE_PROMPTS.Overview;

  // ------------------------------------------------
  // Floating button
  // ------------------------------------------------

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        aria-label="Open Solora AI"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-90"
        style={{ backgroundColor: INK }}
      >
        <WorkflowIcon size={17} />
        Ask Solora
      </button>
    );
  }

  // ------------------------------------------------
  // Chat interface
  // ------------------------------------------------

  return (
    <>
      <div
        className="fixed inset-0 z-[55] bg-black/40 sm:hidden"
        onClick={() => setOpen(false)}
      />

      <aside
        role="dialog"
        aria-label="Solora AI"
        aria-modal="true"
        className="fixed right-0 top-0 z-[60] flex h-full w-full flex-col bg-white shadow-2xl animate-in slide-in-from-right duration-200 sm:w-[400px]"
        style={{ borderLeft: `1px solid ${LINE}` }}
      >
        {/* Header */}

        <div
          className="flex items-center justify-between px-4 py-3"
          style={{ borderBottom: `1px solid ${LINE}` }}
        >
          <div className="flex items-center gap-2">
            <span
              className="flex h-6 w-6 items-center justify-center rounded"
              style={{ backgroundColor: INK }}
            >
              <WorkflowIcon
                size={13}
                className="text-white"
              />
            </span>

            <div className="leading-tight">
              <p
                className="text-sm font-semibold"
                style={{ color: INK }}
              >
                Solora AI
              </p>

              <p
                className="text-[11px]"
                style={{ color: MUTED }}
              >
                You are on {activePage}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={startNewChat}
              disabled={
                messages.length === 0 || pending
              }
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
              <h2
                className="text-lg font-semibold"
                style={{ color: INK }}
              >
                Hi{userName ? ` ${userName}` : ""}, how can I help?
              </h2>

              <p
                className="mt-1 text-sm"
                style={{ color: MUTED }}
              >
                Ask about your tax tasks in TaxFlow.
                Here are some ideas for this page:
              </p>

              <div className="mt-4 flex flex-col gap-2">
                {prompts.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => send(prompt)}
                    disabled={pending || !sessionReady}
                    className="rounded-lg bg-white px-3.5 py-2.5 text-left text-[13px] font-medium transition hover:bg-slate-50 disabled:opacity-50"
                    style={{
                      border: `1px solid ${BORDER}`,
                      color: INK,
                    }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) =>
            message.role === "user" ? (
              <div
                key={message.id}
                className="flex justify-end"
              >
                <div
                  className="max-w-[85%] rounded-lg px-3.5 py-2.5 text-[14px]"
                  style={{
                    backgroundColor: "#F1F5F9",
                    border: `1px solid ${LINE}`,
                    color: INK,
                  }}
                >
                  {message.text}
                </div>
              </div>
            ) : (
              <div key={message.id}>
                <p className="whitespace-pre-wrap text-[14px] leading-relaxed text-slate-700">
                  {message.text}
                </p>

                {message.actions &&
                  message.actions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {message.actions.map((action) => (
                        <button
                          key={action.label}
                          onClick={() => runAction(action)}
                          className="inline-flex items-center gap-2 rounded px-3.5 py-2 text-[13px] font-semibold text-white transition hover:opacity-90"
                          style={{ backgroundColor: INK }}
                        >
                          {action.label}
                          <ArrowRight size={14} />
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            )
          )}

          {pending && (
            <div
              className="flex items-center gap-2 text-[13px]"
              style={{ color: MUTED }}
            >
              <Loader2
                size={14}
                className="animate-spin"
              />
              Solora is thinking…
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Message input */}

        <div className="px-4 pb-4 pt-2">
          <div
            className="rounded-lg bg-white"
            style={{ border: `2px solid ${INK}` }}
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(event) =>
                setInput(event.target.value)
              }
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey
                ) {
                  event.preventDefault();
                  send(input);
                }
              }}
              rows={2}
              placeholder="Ask Solora AI"
              disabled={!sessionReady || pending}
              className="block w-full resize-none bg-transparent px-3 pt-2.5 text-sm text-slate-800 outline-none placeholder:text-[#94A3B8] disabled:opacity-60"
            />

            <div className="flex justify-end px-2.5 pb-2.5">
              <button
                onClick={() => send(input)}
                disabled={
                  pending ||
                  !sessionReady ||
                  !input.trim()
                }
                aria-label="Send"
                className="flex h-7 w-7 items-center justify-center rounded text-white transition disabled:cursor-not-allowed disabled:bg-[#E2E8F0] disabled:text-[#94A3B8]"
                style={{ backgroundColor: INK }}
              >
                {pending ? (
                  <Loader2
                    size={15}
                    className="animate-spin"
                  />
                ) : (
                  <ArrowUp size={15} />
                )}
              </button>
            </div>
          </div>

          <p
            className="mt-2 text-center text-[11px]"
            style={{ color: MUTED }}
          >
            Solora AI can make mistakes. Check important details.
          </p>
        </div>
      </aside>
    </>
  );
}
