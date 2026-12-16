import React, { useEffect, useRef, useState } from "react";
import { Award } from "lucide-react";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * True once the element's top passes 15% above the bottom of the viewport. Never goes back to false.
 * Not a visibility ratio: a tall grid on a short screen could never reach one.
 */
const useRevealed = <T extends Element>() => {
  const ref = useRef<T>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reducedMotion() || !("IntersectionObserver" in window)) {
      setRevealed(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return [ref, revealed] as const;
};

/** Counts 0 → target (ease-out quart) once `start` turns true. */
const useCountUp = (target: number, start: boolean, duration = 1600) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start) return;
    if (reducedMotion()) {
      setValue(target);
      return;
    }
    let frame = 0;
    let t0 = 0;
    const tick = (now: number) => {
      if (!t0) t0 = now;
      const t = Math.min(1, (now - t0) / duration);
      setValue(Math.round(target * (1 - Math.pow(1 - t, 4))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, start, duration]);

  return value;
};

const Tile: React.FC<{
  className?: string;
  index: number;
  revealed: boolean;
  /** "accent" tints the tile emerald, for the one result that should stand out */
  tone?: "plain" | "accent";
  children: React.ReactNode;
}> = ({ className = "", index, revealed, tone = "plain", children }) => (
  <div
    className={`relative flex rounded-2xl md:rounded-3xl border p-4 md:p-6 transition-[border-color,opacity,transform] duration-500 ease-out ${
      tone === "accent"
        ? "border-emerald-500/35 bg-emerald-500/[0.08] hover:border-emerald-500/60"
        : "border-white/10 bg-white/[0.02] hover:border-white/30"
    } ${className}`}
    style={{
      opacity: revealed ? 1 : 0,
      transform: revealed ? "translateY(0)" : "translateY(10px)",
      transitionDelay: revealed ? `${index * 90}ms` : "0ms",
    }}
  >
    {children}
  </div>
);

const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="text-[11px] font-mono uppercase tracking-widest text-white/55">{children}</span>
);

/** "What I deliver" as a bento: one hero tile for the national system, smaller proof tiles around it. */
export const DeliverablesSection: React.FC = () => {
  const [ref, revealed] = useRevealed<HTMLDivElement>();
  const apps = useCountUp(240, revealed);
  const budget = useCountUp(280, revealed);
  const people = useCountUp(30, revealed);

  return (
    <section id="deliverables" className="section-panel text-white px-4 sm:px-6 md:px-12 py-6 md:py-9">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-2 lg:gap-6 mb-5 md:mb-7">
          <div>
            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-xs font-mono font-bold tracking-widest text-white/65">(01)</span>
              <span className="font-serif italic text-lg text-white/60">the receipts</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-light tracking-tight text-white">
              The work, in <span className="font-bold">numbers</span>
            </h2>
          </div>

          <p className="text-sm md:text-base text-white/60 font-sans max-w-sm leading-relaxed">
            Every number here comes from a system I built or led in the last five years.
          </p>
        </div>

        <div ref={ref} className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 md:gap-3">
          {/* Hero tile */}
          <Tile index={0} revealed={revealed} className="col-span-2 lg:row-span-2 flex-col justify-between gap-6">
            <Label>National Placement System</Label>
            <div>
              {/* The final value sets the width, so counting never shifts the layout */}
              <p className="relative w-fit text-6xl md:text-8xl font-bold tracking-tighter leading-none text-white tabular-nums">
                <span className="invisible" aria-hidden="true">240M</span>
                <span className="absolute inset-0" aria-hidden="true">
                  {apps}
                  <span className="text-emerald-400">M</span>
                </span>
                <span className="sr-only">240 million</span>
              </p>
              <p className="mt-2 text-base md:text-lg font-semibold text-white">applications a year, sorted for 16M+ applicants</p>
              <p className="mt-1 text-sm text-white/60 leading-relaxed max-w-md">
                I took it over mid-project as Lead Programmer, re-planned delivery and realigned the requirements with the client.
              </p>
            </div>
          </Tile>

          {/* Award */}
          <Tile index={1} revealed={revealed} className="col-span-2 flex-row items-center gap-4">
            <span className="grid place-items-center shrink-0 w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/25">
              <Award className="w-6 h-6 md:w-7 md:h-7 text-emerald-400" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-lg md:text-xl font-bold tracking-tight text-white leading-tight">Innovation of the Year 2024</p>
              <p className="text-sm text-white/60 mt-0.5">Singapore · Transport Management System, built from scratch by a team of 3</p>
            </div>
          </Tile>

          {/* Solo project: the one accent tile, so the trust and the money read first */}
          <Tile index={2} revealed={revealed} tone="accent" className="col-span-2 lg:col-span-1 flex-col">
            <span className="text-[11px] font-mono uppercase tracking-widest text-emerald-400">Solo dev</span>
            <p className="relative w-fit mt-auto pt-3 text-3xl md:text-4xl font-bold tracking-tight text-white tabular-nums">
              <span className="invisible" aria-hidden="true">RM280k</span>
              <span className="absolute inset-x-0 bottom-0" aria-hidden="true">
                <span className="text-emerald-400">RM</span>
                {budget}
                <span className="text-emerald-400">k</span>
              </span>
              <span className="sr-only">RM280,000</span>
            </p>
            <p className="text-sm text-white/70 mt-1">project that management trusted me to build alone</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {["High CapEx efficiency", "Direct OpEx savings"].map((t) => (
                <li
                  key={t}
                  className="px-2 py-0.5 rounded-full text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30"
                >
                  {t}
                </li>
              ))}
            </ul>
          </Tile>

          <Tile index={3} revealed={revealed} className="col-span-2 lg:col-span-1 flex-col">
            <Label>Team</Label>
            <p className="relative w-fit mt-auto pt-3 text-3xl md:text-4xl font-bold tracking-tight text-white tabular-nums">
              <span className="invisible" aria-hidden="true">30+</span>
              <span className="absolute inset-x-0 bottom-0" aria-hidden="true">
                {people}
                <span className="text-emerald-400">+</span>
              </span>
              <span className="sr-only">30 or more</span>
            </p>
            <p className="text-sm text-white/60 mt-1">people managed: developers, interns and project executives</p>
          </Tile>

          <Tile index={4} revealed={revealed} className="col-span-2 flex-col">
            <Label>Partners</Label>
            <p className="mt-2 text-lg md:text-xl font-semibold tracking-tight text-white">
              GitLab <span className="text-white/30">·</span> NVIDIA <span className="text-white/30">·</span> HPE{" "}
              <span className="text-white/30">·</span> Huawei
            </p>
            <p className="text-sm text-white/60 mt-1">Core solution architect in our GitLab partnership; proofs of concept with all four.</p>
          </Tile>

          <Tile index={5} revealed={revealed} className="col-span-2 flex-col">
            <Label>Quality</Label>
            <p className="mt-2 text-xl md:text-2xl font-bold tracking-tight text-white leading-snug">
              UAT/FAT passed in <span className="text-emerald-400">one session</span>
            </p>
            <p className="text-sm text-white/60 mt-1">
              A first for the company, under my leadership, with AI-assisted end-to-end testing on a legacy workflow system.
            </p>
          </Tile>
        </div>
      </div>
    </section>
  );
};
