import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";

const MiniHrPanel = lazy(() => import("./MiniHrPanel"));

/** The server renders <meta name="minihr" content="10"> only when Mini-HR is enabled. */
const readLimit = (): number | null => {
  const value = document.querySelector('meta[name="minihr"]')?.getAttribute("content");
  return value ? Number(value) || 10 : null;
};

/**
 * "Ask Mini-HR" button for the navbar. Renders nothing when Mini-HR is off.
 * The chat panel's code loads on first hover or click, not with the page.
 */
export const MiniHrButton: React.FC = () => {
  const [limit] = useState(readLimit);
  const [open, setOpen] = useState(false);
  const [wanted, setWanted] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  const close = useCallback(() => setOpen(false), []);

  // Give focus back to the button when the panel closes.
  useEffect(() => {
    if (wasOpen.current && !open) btnRef.current?.focus({ preventScroll: true });
    wasOpen.current = open;
  }, [open]);

  if (limit === null) return null;

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={() => {
          setWanted(true);
          setOpen((o) => !o);
        }}
        onPointerEnter={() => setWanted(true)}
        onFocus={() => setWanted(true)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Ask Mini-HR, an AI assistant about Hafiz's career"
        title="Ask Mini-HR"
        data-cursor-text="Ask"
        className={`relative h-10 rounded-full border flex items-center justify-center gap-2 transition-colors duration-300 w-10 lg:w-auto lg:px-4 xl:w-10 xl:px-0 min-[1400px]:w-auto min-[1400px]:px-4 ${
          open ? "bg-white text-black border-white" : "border-white/25 bg-white/5 hover:bg-white hover:text-black"
        }`}
      >
        <MessageCircle className="w-[17px] h-[17px]" strokeWidth={1.8} aria-hidden="true" />
        <span className="hidden lg:inline xl:hidden min-[1400px]:inline text-xs font-mono font-medium tracking-wider uppercase whitespace-nowrap">Mini-HR</span>
        <span aria-hidden="true" className="absolute top-1.5 right-1.5 lg:top-1 lg:right-1 xl:top-1.5 xl:right-1.5 min-[1400px]:top-1 min-[1400px]:right-1 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[rgb(var(--paper))]" />
      </button>
      {wanted && (
        <Suspense fallback={null}>
          <MiniHrPanel open={open} limit={limit} onClose={close} />
        </Suspense>
      )}
    </>
  );
};
