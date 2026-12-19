import type { ChatMessage, Contact } from "./store";

export type ErrorCode =
  | "chat_limit"
  | "rate_minute"
  | "rate_day"
  | "offline"
  | "too_long"
  | "session"
  | "unknown";

export interface ChatError {
  code: ErrorCode;
  message?: string;
  retryAfter?: number;
  contact?: Contact | null;
}

interface Handlers {
  onSources: (sources: string[]) => void;
  onDelta: (text: string) => void;
  onDone: (contact: Contact | null) => void;
  onError: (error: ChatError) => void;
}

const KNOWN: ErrorCode[] = ["chat_limit", "rate_minute", "rate_day", "offline", "too_long"];

const csrf = () => document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || "";

/**
 * Send the conversation and stream the answer (server-sent events over fetch).
 * If a proxy buffers the stream, the whole answer simply arrives at once.
 */
export async function ask(messages: ChatMessage[], handlers: Handlers, signal?: AbortSignal): Promise<void> {
  let response: Response;
  try {
    response = await fetch("/minihr/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
        "X-CSRF-TOKEN": csrf(),
        "X-Requested-With": "XMLHttpRequest",
      },
      credentials: "same-origin",
      body: JSON.stringify({ messages: messages.map(({ role, content }) => ({ role, content })) }),
      signal,
    });
  } catch (e) {
    if ((e as Error).name === "AbortError") return;
    handlers.onError({ code: "offline" });
    return;
  }

  if (!response.ok) {
    if (response.status === 419) {
      handlers.onError({ code: "session" });
      return;
    }
    const body = await response.json().catch(() => ({}));
    const code: ErrorCode = KNOWN.includes(body.code) ? body.code : response.status >= 500 ? "offline" : "unknown";
    handlers.onError({ code, message: body.message, retryAfter: body.retry_after, contact: body.contact });
    return;
  }

  const reader = response.body?.getReader();
  if (!reader) {
    parse(await response.text(), handlers);
    return;
  }

  const decoder = new TextDecoder();
  let buffer = "";
  let finished = false;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const cut = buffer.lastIndexOf("\n\n");
      if (cut !== -1) {
        finished = parse(buffer.slice(0, cut + 2), handlers) || finished;
        buffer = buffer.slice(cut + 2);
      }
    }
    finished = parse(buffer + decoder.decode(), handlers) || finished;
  } catch (e) {
    if ((e as Error).name === "AbortError") return;
  }
  if (!finished) handlers.onError({ code: "offline" });
}

/** Handle complete SSE events. Returns true once a done or error event was seen. */
function parse(chunk: string, h: Handlers): boolean {
  let finished = false;
  for (const block of chunk.split("\n\n")) {
    const event = /^event: (.+)$/m.exec(block)?.[1];
    const raw = /^data: (.*)$/m.exec(block)?.[1];
    if (!event || raw === undefined) continue;
    let data: any;
    try {
      data = JSON.parse(raw);
    } catch {
      continue;
    }
    if (event === "meta") h.onSources(data.sources || []);
    else if (event === "delta") h.onDelta(data.t || "");
    else if (event === "done") {
      h.onDone(data.contact || null);
      finished = true;
    } else if (event === "error") {
      h.onError({ code: data.code === "offline" ? "offline" : "unknown", message: data.message, contact: data.contact });
      finished = true;
    }
  }
  return finished;
}
