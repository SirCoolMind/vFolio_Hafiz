import { useSyncExternalStore } from "react";

/**
 * Mini-HR conversations live only in this browser (localStorage).
 * Nothing about a chat is stored on the server except the anonymous question log.
 */

export interface Contact {
  name: string;
  phone: string;
  email: string;
  whatsapp: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
  /** Show the contact card (at the [[contact]] marker, or at the end). */
  card?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

interface State {
  conversations: Conversation[];
  activeId: string | null;
  contact: Contact | null;
}

const KEY = "minihr:v1";
export const MAX_CONVERSATIONS = 10;

const empty: State = { conversations: [], activeId: null, contact: null };

const load = (): State => {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || "null");
    if (parsed && Array.isArray(parsed.conversations)) return { ...empty, ...parsed };
  } catch {
    // Corrupt or blocked storage: start fresh.
  }
  return empty;
};

let state: State = typeof window === "undefined" ? empty : load();
const listeners = new Set<() => void>();

const set = (next: State) => {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private mode or full storage: keep working in memory for this visit.
  }
  listeners.forEach((l) => l());
};

// Keep several open tabs in step.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) {
      state = load();
      listeners.forEach((l) => l());
    }
  });
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useMiniHr = () => useSyncExternalStore(subscribe, () => state, () => empty);

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

const titleFrom = (question: string) => {
  const clean = question.replace(/\s+/g, " ").trim();
  return clean.length > 48 ? `${clean.slice(0, 47)}…` : clean;
};

const patch = (id: string, fn: (c: Conversation) => Conversation) =>
  set({ ...state, conversations: state.conversations.map((c) => (c.id === id ? fn(c) : c)) });

export const miniHr = {
  get: () => state,

  select: (id: string | null) => set({ ...state, activeId: id }),

  /** Start a conversation with its first question. Returns its id and whether an old chat was dropped. */
  create: (question: string): { id: string; dropped: boolean } => {
    const now = Date.now();
    const conversation: Conversation = { id: newId(), title: titleFrom(question), createdAt: now, updatedAt: now, messages: [] };
    let kept = [...state.conversations].sort((a, b) => b.updatedAt - a.updatedAt);
    const dropped = kept.length >= MAX_CONVERSATIONS;
    kept = kept.slice(0, MAX_CONVERSATIONS - 1);
    set({ ...state, conversations: [conversation, ...kept], activeId: conversation.id });
    return { id: conversation.id, dropped };
  },

  push: (id: string, message: ChatMessage) =>
    patch(id, (c) => ({ ...c, updatedAt: Date.now(), messages: [...c.messages, message] })),

  /** Replace the last message (the streaming answer). */
  updateLast: (id: string, fn: (m: ChatMessage) => ChatMessage) =>
    patch(id, (c) => ({ ...c, messages: [...c.messages.slice(0, -1), fn(c.messages[c.messages.length - 1])] })),

  /** Drop trailing messages, e.g. a question whose answer failed. Empty chats are removed. */
  trim: (id: string, count: number) => {
    const c = state.conversations.find((x) => x.id === id);
    if (!c) return;
    const messages = c.messages.slice(0, Math.max(0, c.messages.length - count));
    if (messages.length === 0) miniHr.remove(id);
    else patch(id, (x) => ({ ...x, messages }));
  },

  remove: (id: string) =>
    set({
      ...state,
      conversations: state.conversations.filter((c) => c.id !== id),
      activeId: state.activeId === id ? null : state.activeId,
    }),

  setContact: (contact: Contact) => set({ ...state, contact }),
};
