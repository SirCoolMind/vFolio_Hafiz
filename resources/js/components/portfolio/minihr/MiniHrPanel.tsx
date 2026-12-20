import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp, BookOpen, Clock, PanelLeft, Plus, RotateCw, Sparkles, Trash2, WifiOff, X } from "lucide-react";
import { Answer, ContactCard } from "./Answer";
import { ask, type ChatError } from "./api";
import { MAX_CONVERSATIONS, miniHr, useMiniHr, type Conversation } from "./store";

const GREETING = "Hi, I'm Mini-HR, an AI assistant for Hafiz Ruslan's work. Feel free to ask anything about his career.";
const STARTERS = ["What has Hafiz led?", "Biggest system he built?", "What's his tech stack?", "Expected salary and notice period?"];
const MAX_CHARS = 500;
const CONTACT_MARKER = /\[\[\s*contact\s*\]\]/i;
const ASK_MARKER = /\[\[\s*ask\s*:/i;

const asked = (c?: Conversation | null) => (c ? c.messages.filter((m) => m.role === "user").length : 0);

const stamp = (t: number) =>
  new Date(t).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

const hours = (seconds = 3600) => {
  const h = Math.max(1, Math.ceil(seconds / 3600));
  return h === 1 ? "1 hour" : `${h} hours`;
};

const DESKTOP_QUERY = "(min-width: 768px)";
const isDesktop = () => window.matchMedia(DESKTOP_QUERY).matches;

interface Props {
  open: boolean;
  limit: number;
  onClose: () => void;
}

export default function MiniHrPanel({ open, limit, onClose }: Props) {
  const { conversations, activeId, contact } = useMiniHr();
  const reduceMotion = useReducedMotion();
  const active = useMemo(() => conversations.find((c) => c.id === activeId) ?? null, [conversations, activeId]);
  const sorted = useMemo(() => [...conversations].sort((a, b) => b.updatedAt - a.updatedAt), [conversations]);

  const [draft, setDraft] = useState("");
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [error, setError] = useState<ChatError | null>(null);
  const [wait, setWait] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [sidebar, setSidebar] = useState(() => (typeof window !== "undefined" ? isDesktop() : true));
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);
  const abortRef = useRef<AbortController | null>(null);

  const count = asked(active);
  const full = count >= limit;
  const busy = streamingId !== null;

  // Focus the box on open. Below 768px the chat is full screen: the chat list starts closed
  // (as a drawer) and the page behind stops scrolling. Follow the window if it is resized.
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 60);
    const prev = document.body.style.overflow;
    const mq = window.matchMedia(DESKTOP_QUERY);
    const apply = () => {
      setSidebar(mq.matches);
      document.body.style.overflow = mq.matches ? prev : "hidden";
    };
    apply();
    mq.addEventListener("change", apply);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      mq.removeEventListener("change", apply);
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  // Stop a running answer if the visitor leaves the page.
  useEffect(() => () => abortRef.current?.abort(), []);

  // "Slow down" countdown.
  useEffect(() => {
    if (wait <= 0) return;
    const t = window.setTimeout(() => {
      setWait((w) => w - 1);
      if (wait === 1) setError((e) => (e?.code === "rate_minute" ? null : e));
    }, 1000);
    return () => window.clearTimeout(t);
  }, [wait]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 6000);
    return () => window.clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    if (!confirmId) return;
    const t = window.setTimeout(() => setConfirmId(null), 3500);
    return () => window.clearTimeout(t);
  }, [confirmId]);

  // Follow the answer as it streams, unless the visitor scrolled up to read.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && stickRef.current) el.scrollTop = el.scrollHeight;
  }, [active?.messages, error, streamingId]);

  useLayoutEffect(() => {
    stickRef.current = true;
  }, [activeId]);

  // Grow the textarea with its content, up to about five lines.
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }, [draft, open]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (el) stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
  };

  const select = (id: string | null) => {
    if (busy) return;
    miniHr.select(id);
    setError((e) => (e?.code === "rate_minute" || e?.code === "rate_day" ? e : null));
    if (!isDesktop()) setSidebar(false);
    window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 30);
  };

  const remove = (id: string) => {
    if (confirmId !== id) {
      setConfirmId(id);
      return;
    }
    if (busy && streamingId === id) abortRef.current?.abort();
    miniHr.remove(id);
    setConfirmId(null);
    setError(null);
  };

  const send = useCallback(
    (text: string) => {
      const question = text.trim();
      if (!question || busy || wait > 0) return;
      if (question.length > MAX_CHARS) {
        setError({ code: "too_long" });
        return;
      }
      if (full) {
        setError({ code: "chat_limit" });
        return;
      }

      let id = active?.id;
      if (!id) {
        const created = miniHr.create(question);
        id = created.id;
        if (created.dropped) setNotice(`Your oldest chat was removed to keep the latest ${MAX_CONVERSATIONS}.`);
      }
      const history = [...(active?.messages ?? []), { role: "user" as const, content: question }];
      const convId = id;

      miniHr.push(convId, { role: "user", content: question });
      miniHr.push(convId, { role: "assistant", content: "", sources: [] });
      setDraft("");
      setError(null);
      setStreamingId(convId);
      stickRef.current = true;

      const controller = new AbortController();
      abortRef.current = controller;

      ask(
        history,
        {
          onSources: (sources) => miniHr.updateLast(convId, (m) => ({ ...m, sources })),
          onDelta: (t) => miniHr.updateLast(convId, (m) => ({ ...m, content: m.content + t })),
          onDone: (c) => {
            if (c) {
              miniHr.setContact(c);
              miniHr.updateLast(convId, (m) => ({ ...m, card: true }));
            }
            setStreamingId(null);
          },
          onError: (e) => {
            if (e.contact) miniHr.setContact(e.contact);
            miniHr.trim(convId, 2);
            setDraft(question);
            setError(e);
            if (e.code === "rate_minute") setWait(Math.max(1, e.retryAfter ?? 30));
            setStreamingId(null);
          },
        },
        controller.signal
      ).finally(() => {
        if (abortRef.current === controller) abortRef.current = null;
        setStreamingId((s) => (s === convId ? null : s));
      });
    },
    [active, busy, full, wait]
  );

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send(draft);
    }
  };

  const bannerContact = error?.contact ?? contact;
  const disabled = full || busy || wait > 0 || error?.code === "rate_day" || error?.code === "session";

  const list = (
    <div className="flex flex-col h-full min-h-0">
      <div className="p-3 border-b border-white/10">
        <button
          type="button"
          onClick={() => select(null)}
          disabled={busy}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-white/20 hover:border-white/40 hover:bg-white/5 text-sm transition-colors disabled:opacity-50"
        >
          <Plus className="w-4 h-4" aria-hidden="true" /> New chat
        </button>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-2 space-y-1">
        {notice && <p className="px-2 py-1.5 text-[11px] leading-snug text-amber-400">{notice}</p>}
        {sorted.length === 0 && <p className="px-2 py-3 text-xs text-white/50">Your chats stay in this browser. Up to {MAX_CONVERSATIONS} are kept.</p>}
        {sorted.map((c) => {
          const isActive = c.id === activeId;
          const confirming = confirmId === c.id;
          return (
            <div
              key={c.id}
              className={`group relative rounded-xl border transition-colors ${
                isActive ? "border-emerald-400/40 bg-emerald-400/[0.07]" : "border-transparent hover:bg-white/5"
              }`}
            >
              <button type="button" onClick={() => select(c.id)} className="w-full text-left pl-3 pr-9 py-2.5" aria-current={isActive ? "true" : undefined}>
                <span className="block text-[13px] font-medium text-white truncate">{c.title}</span>
                <span className="block text-[11px] text-white/50 mt-0.5 font-mono">
                  {asked(c)}/{limit} · {stamp(c.updatedAt)}
                </span>
              </button>
              <button
                type="button"
                onClick={() => remove(c.id)}
                aria-label={confirming ? `Confirm delete "${c.title}"` : `Delete "${c.title}"`}
                title={confirming ? "Click again to delete" : "Delete chat"}
                className={`absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                  confirming
                    ? "opacity-100 bg-red-500/15 text-red-400"
                    : "opacity-100 md:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 text-white/50 hover:text-red-400 hover:bg-white/5"
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  const banner = error && (
    <div role="alert" className="rounded-2xl border border-amber-400/30 bg-amber-400/[0.07] p-3 text-sm space-y-2.5">
      <div className="flex items-start gap-2.5">
        {error.code === "offline" ? (
          <WifiOff className="w-4 h-4 mt-0.5 shrink-0 text-amber-400" aria-hidden="true" />
        ) : (
          <Clock className="w-4 h-4 mt-0.5 shrink-0 text-amber-400" aria-hidden="true" />
        )}
        <div className="space-y-1 text-white/85 leading-relaxed">
          {error.code === "chat_limit" && <p>This chat has reached its {limit}-question limit. Start a new chat to keep asking.</p>}
          {error.code === "rate_minute" && <p>Slow down a little. You can ask again in {wait} s.</p>}
          {error.code === "rate_day" && (
            <p>
              You've reached today's question limit. Mini-HR resets in about {hours(error.retryAfter)}. You can also reach Hafiz
              directly:
            </p>
          )}
          {error.code === "offline" && <p>Mini-HR is offline right now. Your question is still in the box, so you can try again, or reach Hafiz directly:</p>}
          {error.code === "too_long" && <p>Please keep your question under {MAX_CHARS} characters.</p>}
          {error.code === "session" && <p>Your session expired. Refresh the page, then ask again.</p>}
          {error.code === "unknown" && <p>Something went wrong. Please try again.</p>}
        </div>
      </div>
      {error.code === "chat_limit" && (
        <button type="button" onClick={() => select(null)} className="ml-[26px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-black text-xs font-semibold">
          <Plus className="w-3.5 h-3.5" aria-hidden="true" /> New chat
        </button>
      )}
      {error.code === "session" && (
        <button type="button" onClick={() => window.location.reload()} className="ml-[26px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-black text-xs font-semibold">
          <RotateCw className="w-3.5 h-3.5" aria-hidden="true" /> Refresh
        </button>
      )}
      {(error.code === "rate_day" || error.code === "offline") && bannerContact && <ContactCard contact={bannerContact} />}
    </div>
  );

  const fullBanner = full && !error && (
    <div role="status" className="rounded-2xl border border-amber-400/30 bg-amber-400/[0.07] p-3 text-sm flex flex-wrap items-center gap-x-3 gap-y-2">
      <p className="text-white/85">This chat has reached its {limit}-question limit. Start a new chat to keep asking.</p>
      <button type="button" onClick={() => select(null)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-black text-xs font-semibold">
        <Plus className="w-3.5 h-3.5" aria-hidden="true" /> New chat
      </button>
    </div>
  );

  const body = (
    <motion.div
      key="minihr"
      role="dialog"
      aria-modal="false"
      aria-label="Mini-HR chat"
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      style={{ transformOrigin: "top right" }}
      className="minihr-panel fixed z-50 inset-0 md:inset-auto md:top-[84px] md:right-12 md:w-[760px] md:max-w-[calc(100vw-3rem)] md:h-[560px] md:max-h-[calc(100dvh-104px)] h-[100dvh] flex bg-panel text-white md:rounded-2xl md:border md:border-white/15 md:shadow-[0_24px_80px_-20px_rgba(0,0,0,0.55)] overflow-hidden"
    >
      {/* Conversation list: side column on desktop, slide-over drawer on phones */}
      <AnimatePresence initial={false}>
        {sidebar && (
          <>
            <motion.div
              key="scrim"
              className="md:hidden absolute inset-0 z-10 bg-black/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebar(false)}
              aria-hidden="true"
            />
            <motion.aside
              key="list"
              aria-label="Your chats"
              initial={reduceMotion ? { opacity: 0 } : { x: -24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { x: -24, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="absolute md:static z-20 inset-y-0 left-0 w-[78%] max-w-[300px] md:w-60 shrink-0 bg-panel md:bg-white/[0.02] border-r border-white/10"
            >
              {list}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <section className="flex-1 min-w-0 flex flex-col">
        {/* Header */}
        <header className="flex items-center gap-2 px-3 md:px-4 h-14 box-content pt-[env(safe-area-inset-top)] md:pt-0 border-b border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => setSidebar((s) => !s)}
            aria-label={sidebar ? "Hide chats" : "Show chats"}
            aria-expanded={sidebar}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-white/70 hover:text-white hover:bg-white/5"
          >
            <PanelLeft className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold truncate">{active?.title ?? "Mini-HR"}</p>
            <p className="text-[11px] font-mono text-white/50 truncate">AI assistant for Hafiz's career</p>
          </div>
          {active && (
            <button
              type="button"
              onClick={() => remove(active.id)}
              aria-label={confirmId === active.id ? "Confirm delete this chat" : "Delete this chat"}
              className={`h-9 rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
                confirmId === active.id ? "px-3 bg-red-500/15 text-red-400 text-xs font-medium" : "w-9 text-white/60 hover:text-red-400 hover:bg-white/5"
              }`}
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              {confirmId === active.id && <span>Delete?</span>}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Mini-HR"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-white/70 hover:text-white hover:bg-white/5"
          >
            <X className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </header>

        {/* Messages */}
        <div ref={scrollRef} onScroll={onScroll} className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 md:px-6 py-5 space-y-5 text-[14.5px]">
          {!active && (
            <div className="h-full flex flex-col justify-center gap-5 max-w-md mx-auto py-4">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-2xl bg-emerald-400/10 border border-emerald-400/30 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-emerald-400" aria-hidden="true" />
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-400">Mini-HR</span>
              </div>
              <p className="text-lg md:text-xl leading-snug text-white">{GREETING}</p>
              <div className="flex flex-wrap gap-2">
                {STARTERS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => send(q)}
                    disabled={disabled}
                    className="px-3.5 py-2 rounded-full border border-white/15 bg-white/[0.03] hover:border-emerald-400/50 hover:bg-emerald-400/[0.07] text-[13px] text-white/85 transition-colors disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {active?.messages.map((m, i) => {
            const isLast = i === active.messages.length - 1;
            const streaming = isLast && streamingId === active.id && m.role === "assistant";
            if (m.role === "user") {
              return (
                <div key={i} className="flex justify-end">
                  <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-white/[0.07] border border-white/10 px-3.5 py-2.5 text-white">{m.content}</p>
                </div>
              );
            }
            return (
              <div key={i} className="max-w-[92%] text-white/85" aria-live={streaming ? "polite" : undefined}>
                {m.content === "" && streaming ? (
                  <span className="inline-flex gap-1 py-2" aria-label="Mini-HR is typing">
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="w-1.5 h-1.5 rounded-full bg-white/50 animate-bounce" style={{ animationDelay: `${d * 120}ms` }} />
                    ))}
                  </span>
                ) : (
                  <Answer
                    text={m.content}
                    contact={contact}
                    card={!!m.card}
                    streaming={streaming}
                    onAsk={send}
                    askDisabled={disabled}
                  />
                )}
                {/* Answers that send the visitor to Hafiz (personal, unknown, contact) cite nothing. */}
                {!streaming && !m.card && !CONTACT_MARKER.test(m.content) && !ASK_MARKER.test(m.content) && m.sources && m.sources.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {m.sources.map((s) => (
                      <span key={s} className="inline-flex items-center gap-1 max-w-full px-2 py-0.5 rounded-md border border-white/10 bg-white/[0.03] text-[11px] font-mono text-white/55">
                        <BookOpen className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">{s}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {banner}
          {fullBanner}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
          className="shrink-0 border-t border-white/10 px-3 md:px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          <div className={`flex items-end gap-2 rounded-2xl border bg-white/[0.03] pl-3.5 pr-1.5 py-1.5 transition-colors ${disabled ? "border-white/10" : "border-white/20 focus-within:border-emerald-400/60"}`}>
            <textarea
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={onKeyDown}
              rows={1}
              maxLength={MAX_CHARS + 50}
              disabled={full || error?.code === "rate_day" || error?.code === "session"}
              placeholder={full ? "Start a new chat to keep asking" : "Ask about Hafiz's work…"}
              aria-label="Your question for Mini-HR"
              className="minihr-input flex-1 resize-none bg-transparent py-2 text-base md:text-[15px] text-white placeholder:text-white/40 outline-none disabled:cursor-not-allowed"
            />
            <button
              type="submit"
              disabled={disabled || !draft.trim()}
              aria-label="Send question"
              className="w-9 h-9 mb-0.5 shrink-0 rounded-xl flex items-center justify-center bg-white text-black disabled:bg-white/10 disabled:text-white/35 transition-colors"
            >
              <ArrowUp className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>
          </div>
          <div className="flex items-center justify-between gap-3 mt-2 px-1 text-[11px] font-mono">
            <span className="text-white/45 truncate">AI answers may be wrong.</span>
            <span className={`shrink-0 ${draft.length > MAX_CHARS ? "text-red-400" : count >= limit - 2 ? "text-amber-400" : "text-white/50"}`}>
              {draft.length > MAX_CHARS - 100 ? `${draft.length}/${MAX_CHARS} chars · ` : ""}
              {count}/{limit} questions
            </span>
          </div>
        </form>
      </section>
    </motion.div>
  );

  return createPortal(<AnimatePresence>{open && body}</AnimatePresence>, document.body);
}
