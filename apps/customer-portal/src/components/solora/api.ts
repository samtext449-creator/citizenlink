// Solora AI backend helpers

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_SOLARA_API_URL || "https://xecoflow-2gen.onrender.com"
).replace(/\/+$/, "");

export const THREADS_STORAGE_KEY = "solora_workspace_threads";

export type ChatAction =
  | { id: string; label: string; kind: "navigate"; to: string }
  | { id: string; label: string; kind: "prompt"; prompt: string };

export type StructuredEmail = {
  id: string;
  sender: string;
  email: string;
  subject: string;
  date: string;
  snippet: string;
  isLatest?: boolean;
};

export type StructuredOptions = {
  question: string;
  choices: { id: string; label: string; value: string }[];
};

export type AgentReply = {
  text: string;
  actions?: ChatAction[];
  emails?: StructuredEmail[];
  options?: StructuredOptions;
  agent?: string;
  model?: string;
  workflow?: any;
};

export interface ApiResponse<T = any> {
  success?: boolean;
  message?: string;
  error?: { message?: string; code?: string } | string;
  data?: T;
}

export interface GuestSession {
  sessionId: string;
  expiresIn: number;
}

export function normalizeActions(raw: unknown): ChatAction[] | undefined {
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
      out.push({ id, label: a.label, kind: "navigate", to: a.page });
    }
  });
  return out.length ? out : undefined;
}

export function normalizeEmails(raw: unknown): StructuredEmail[] | undefined {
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

export function normalizeOptions(raw: any): StructuredOptions | undefined {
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

export async function readApiResponse<T>(response: Response): Promise<ApiResponse<T>> {
  try {
    return await response.json();
  } catch {
    throw new Error(`The backend returned an invalid response (HTTP ${response.status}).`);
  }
}

export function getErrorMessage(result: ApiResponse): string {
  if (typeof result.error === "string") return result.error;
  return result.error?.message || result.message || "Solora could not process your request.";
}

export async function createGuestSession(): Promise<GuestSession> {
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

export async function sendChatMessage(message: string, sessionId: string): Promise<AgentReply> {
  let taxflowUserId: number | undefined;
  try {
    const storedId = localStorage.getItem("taxflow_user_id");
    if (storedId) taxflowUserId = parseInt(storedId, 10);
  } catch {}

  const response = await fetch(`${API_BASE_URL}/api/guest/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ sessionId, message, taxflowUserId }),
  });

  const result = await readApiResponse<any>(response);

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
    workflow: result.data.workflow,
  };
}

export async function askAgent(message: string, sessionId: string): Promise<{ reply: AgentReply; newSessionId?: string }> {
  try {
    return { reply: await sendChatMessage(message, sessionId) };
  } catch (error) {
    const status = (error as Error & { status?: number }).status;
    if (status !== 404) throw error;
    const newSession = await createGuestSession();
    const reply = await sendChatMessage(message, newSession.sessionId);
    return { reply, newSessionId: newSession.sessionId };
  }
}

export const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function threadTitle(text: string) {
  const t = text.trim().replace(/\s+/g, " ");
  return t.length > 32 ? `${t.slice(0, 32)}…` : t;
}
