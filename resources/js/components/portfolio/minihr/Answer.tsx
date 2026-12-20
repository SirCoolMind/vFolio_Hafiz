import React from "react";
import { CornerDownRight, Mail, MessageCircle, Phone } from "lucide-react";
import type { Contact } from "./store";

const MARKER = /\[\[\s*contact\s*\]\]/i;
// Suggested questions: [[ask: What are his hobbies?]] becomes a tappable chip.
const ASK = /\[\[\s*ask\s*:\s*([^\]\n]+?)\s*\]\]/gi;
// While streaming, hide a marker that has only partly arrived ("[[cont", "[[ask: What a").
const PARTIAL_MARKER = /\[(?:\[[^\]\n]*\]?)?$/;
const LIST_ITEM = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/;

/** **bold** and `code` inside a line. Text is rendered as React nodes, never as HTML. */
const inline = (text: string, key: string): React.ReactNode[] =>
  text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4)
      return (
        <strong key={`${key}-${i}`} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2)
      return (
        <code key={`${key}-${i}`} className="font-mono text-[0.85em] px-1 py-0.5 rounded bg-white/10">
          {part.slice(1, -1)}
        </code>
      );
    return part;
  });

/** Paragraphs and bullet lists from the small Markdown subset the prompt asks for. */
const Blocks: React.FC<{ text: string; id: string }> = ({ text, id }) => {
  const out: React.ReactNode[] = [];
  let para: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const flushPara = () => {
    if (para.length) {
      const k = `${id}-p${out.length}`;
      out.push(
        <p key={k}>
          {para.flatMap((line, i) => (i ? [<br key={`${k}-br${i}`} />, ...inline(line, `${k}-${i}`)] : inline(line, `${k}-${i}`)))}
        </p>
      );
      para = [];
    }
  };
  const flushList = () => {
    if (list) {
      const k = `${id}-l${out.length}`;
      const Tag = list.ordered ? "ol" : "ul";
      out.push(
        <Tag key={k} className={`${list.ordered ? "list-decimal" : "list-disc"} pl-5 space-y-1 marker:text-white/40`}>
          {list.items.map((item, i) => (
            <li key={i}>{inline(item, `${k}-${i}`)}</li>
          ))}
        </Tag>
      );
      list = null;
    }
  };

  for (const raw of text.split("\n")) {
    const line = raw.replace(/^#{1,6}\s+/, "");
    const item = LIST_ITEM.exec(line);
    if (item) {
      flushPara();
      const ordered = /^\s*\d/.test(line);
      if (!list || list.ordered !== ordered) {
        flushList();
        list = { ordered, items: [] };
      }
      list.items.push(item[1]);
    } else if (line.trim() === "") {
      flushPara();
      flushList();
    } else {
      flushList();
      para.push(line.trim());
    }
  }
  flushPara();
  flushList();

  return <>{out}</>;
};

/** "+60192334157" -> "+60 19-233 4157" (Malaysian mobile); other numbers are shown as written. */
const prettyPhone = (phone: string) => {
  const m = /^\+60(1\d)(\d{3})(\d{4,5})$/.exec(phone.replace(/[\s-]/g, ""));
  return m ? `+60 ${m[1]}-${m[2]} ${m[3]}` : phone;
};

export const ContactCard: React.FC<{ contact: Contact }> = ({ contact }) => {
  const action =
    "inline-flex items-center gap-2 min-w-0 max-w-full px-3 py-1.5 rounded-full border border-white/10 bg-white/[0.04] hover:bg-white/10 hover:border-white/25 transition-colors text-[13px] text-white";
  return (
    <div className="my-1 rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.06] p-3">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-emerald-400 mb-2">Reach {contact.name} directly</p>
      <div className="flex flex-wrap gap-2">
        <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className={action}>
          <Phone className="w-3.5 h-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
          <span className="whitespace-nowrap">{prettyPhone(contact.phone)}</span>
        </a>
        <a href={contact.whatsapp} target="_blank" rel="noopener noreferrer" className={action}>
          <MessageCircle className="w-3.5 h-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
        <a href={`mailto:${contact.email}`} className={action}>
          <Mail className="w-3.5 h-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
          <span className="truncate">{contact.email}</span>
        </a>
      </div>
    </div>
  );
};

// Bits a small model sometimes leaks: "[Contact Details]" placeholders and talk of its "facts".
const tidy = (text: string) =>
  text
    .replace(/(^|[^[])\[[A-Z][A-Za-z ]{2,30}\](?!\])(?!\()/g, "$1")
    .replace(/\s+(?:in|from) the (?:facts|notes|context)(?: (?:provided|given|above|I have))?/gi, "")
    .replace(/[ \t]+([.,!?:])/g, "$1");

interface AnswerProps {
  text: string;
  contact: Contact | null;
  card?: boolean;
  streaming?: boolean;
  /** Ask a suggested question; chips are hidden without it. */
  onAsk?: (question: string) => void;
  askDisabled?: boolean;
}

/** An assistant answer: Markdown text, the contact card where the model placed [[contact]] (or at the end), then question chips. */
export const Answer: React.FC<AnswerProps> = ({ text, contact, card, streaming, onAsk, askDisabled }) => {
  const raw = streaming ? text.replace(PARTIAL_MARKER, "") : text;
  const asks = Array.from(new Set(Array.from(raw.matchAll(ASK), (m) => m[1].trim()))).slice(0, 6);
  const clean = tidy(raw.replace(ASK, "").replace(/\n{3,}/g, "\n\n"));
  const parts = clean.split(MARKER);
  const showCards = !!contact && (card || streaming);

  return (
    <div className="space-y-2.5 leading-relaxed">
      {parts.map((part, i) => (
        <React.Fragment key={i}>
          {part.trim() && <Blocks text={part.trim()} id={`b${i}`} />}
          {i < parts.length - 1 && showCards && <ContactCard contact={contact} />}
        </React.Fragment>
      ))}
      {card && contact && parts.length === 1 && !streaming && <ContactCard contact={contact} />}
      {onAsk && asks.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {asks.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => onAsk(q)}
              disabled={askDisabled || streaming}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/[0.06] hover:bg-emerald-400/[0.12] hover:border-emerald-400/60 text-[13px] text-white text-left transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CornerDownRight className="w-3.5 h-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>{q}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
