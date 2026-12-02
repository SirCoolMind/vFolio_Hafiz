import React, { useEffect, useState } from "react";
import { RICH_SKILLS, RichSkill, CATEGORY_ACCENT } from "./skills-data";
import { TechIcon } from "./TechIcon";
import {
  Sparkles,
  Zap,
  Server,
  Terminal,
} from "lucide-react";

interface GridSkillItem {
  skill: RichSkill;
  colSpan: string;
}

export const HolographicShowroom: React.FC<{ header?: React.ReactNode }> = ({ header }) => {
  const [activeHighlight, setActiveHighlight] = useState<RichSkill>(RICH_SKILLS[0]);
  const [openTooltipId, setOpenTooltipId] = useState<string | null>(null);

  useEffect(() => {
    if (openTooltipId === null) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Element && event.target.closest("[data-skill-pill]"))) {
        setOpenTooltipId(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenTooltipId(null);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openTooltipId]);

  // Track 1 and Track 2 for dual-direction infinite marquee ribbons
  const track1 = [
    RICH_SKILLS.find((s) => s.id === "vue")!,
    RICH_SKILLS.find((s) => s.id === "laravel-backend")!,
    RICH_SKILLS.find((s) => s.id === "nodejs")!,
    RICH_SKILLS.find((s) => s.id === "vite")!,
    RICH_SKILLS.find((s) => s.id === "latex-pipeline")!,
    RICH_SKILLS.find((s) => s.id === "clickhouse")!,
    RICH_SKILLS.find((s) => s.id === "gitlab-devsecops")!,
    RICH_SKILLS.find((s) => s.id === "antigravity")!,
    RICH_SKILLS.find((s) => s.id === "redis-valkey")!,
    RICH_SKILLS.find((s) => s.id === "docker-vbox")!,
    RICH_SKILLS.find((s) => s.id === "on-prem-nvidia")!,
  ].filter(Boolean);

  const track2 = [
    RICH_SKILLS.find((s) => s.id === "react-next")!,
    RICH_SKILLS.find((s) => s.id === "blade-jquery")!,
    RICH_SKILLS.find((s) => s.id === "npm")!,
    RICH_SKILLS.find((s) => s.id === "pnpm")!,
    RICH_SKILLS.find((s) => s.id === "mysql")!,
    RICH_SKILLS.find((s) => s.id === "nosql-mongo")!,
    RICH_SKILLS.find((s) => s.id === "git-versioning")!,
    RICH_SKILLS.find((s) => s.id === "etl-data")!,
    RICH_SKILLS.find((s) => s.id === "claude-code")!,
    RICH_SKILLS.find((s) => s.id === "deepseek-qwen")!,
    RICH_SKILLS.find((s) => s.id === "local-agent")!,
    RICH_SKILLS.find((s) => s.id === "laragon-homestead")!,
  ].filter(Boolean);

  // 4 Stacks, mathematically aligned in 12-column grids with clean top hairline accents (no light leaking!)
  const categories = [
    {
      title: "Front-End Presentation",
      icon: <Zap className="w-5 h-5" />,
      accent: "accent-frontend",
      totalCount: 5,
      summary: "High-performance reactive interfaces and asset compilation engines built with Vue 3, React, Vite, NPM, and PNPM.",
      row1: [
        { skill: RICH_SKILLS.find((s) => s.id === "vue")!, colSpan: "col-span-12 sm:col-span-4" },
        { skill: RICH_SKILLS.find((s) => s.id === "react-next")!, colSpan: "col-span-12 sm:col-span-4" },
        { skill: RICH_SKILLS.find((s) => s.id === "vite")!, colSpan: "col-span-12 sm:col-span-4" },
      ],
      row2: [
        { skill: RICH_SKILLS.find((s) => s.id === "npm")!, colSpan: "col-span-12 sm:col-span-6" },
        { skill: RICH_SKILLS.find((s) => s.id === "pnpm")!, colSpan: "col-span-12 sm:col-span-6" },
      ],
    },
    {
      title: "Backend Presentation",
      icon: <Server className="w-5 h-5" />,
      accent: "accent-backend",
      totalCount: 7,
      summary: "Enterprise service architecture, 1,000+ pgs/sec LaTeX pipeline, Node.js runtime, MySQL indexing, ClickHouse, and Redis.",
      row1: [
        { skill: RICH_SKILLS.find((s) => s.id === "laravel-backend")!, colSpan: "col-span-6 sm:col-span-3" },
        { skill: RICH_SKILLS.find((s) => s.id === "nodejs")!, colSpan: "col-span-6 sm:col-span-3" },
        { skill: RICH_SKILLS.find((s) => s.id === "latex-pipeline")!, colSpan: "col-span-6 sm:col-span-3" },
        { skill: RICH_SKILLS.find((s) => s.id === "mysql")!, colSpan: "col-span-6 sm:col-span-3" },
      ],
      row2: [
        { skill: RICH_SKILLS.find((s) => s.id === "clickhouse")!, colSpan: "col-span-12 sm:col-span-4" },
        { skill: RICH_SKILLS.find((s) => s.id === "postgres-sqlite")!, colSpan: "col-span-6 sm:col-span-4" },
        { skill: RICH_SKILLS.find((s) => s.id === "redis-valkey")!, colSpan: "col-span-6 sm:col-span-4" },
      ],
    },
    {
      title: "DevOps & Runtime Infra",
      icon: <Terminal className="w-5 h-5" />,
      accent: "accent-devops",
      totalCount: 6,
      summary: "GitLab DevSecOps automation, Git flow, ETL pipelines (Talend, Apache HOP), Docker, Laragon, and Linux administration.",
      row1: [
        { skill: RICH_SKILLS.find((s) => s.id === "gitlab-devsecops")!, colSpan: "col-span-12 sm:col-span-4" },
        { skill: RICH_SKILLS.find((s) => s.id === "git-versioning")!, colSpan: "col-span-6 sm:col-span-4" },
        { skill: RICH_SKILLS.find((s) => s.id === "etl-data")!, colSpan: "col-span-6 sm:col-span-4" },
      ],
      row2: [
        { skill: RICH_SKILLS.find((s) => s.id === "docker-vbox")!, colSpan: "col-span-12 sm:col-span-4" },
        { skill: RICH_SKILLS.find((s) => s.id === "laragon-homestead")!, colSpan: "col-span-6 sm:col-span-4" },
        { skill: RICH_SKILLS.find((s) => s.id === "linux-systems")!, colSpan: "col-span-6 sm:col-span-4" },
      ],
    },
    {
      title: "AI & Autonomous Workflows",
      icon: <Sparkles className="w-5 h-5" />,
      accent: "accent-ai",
      totalCount: 5,
      summary: "Google Antigravity agentic workflows, Claude Code CLI agent, DeepSeek reasoning, Local Agents, and NVIDIA GPU acceleration.",
      row1: [
        { skill: RICH_SKILLS.find((s) => s.id === "antigravity")!, colSpan: "col-span-12 sm:col-span-4" },
        { skill: RICH_SKILLS.find((s) => s.id === "claude-code")!, colSpan: "col-span-6 sm:col-span-4" },
        { skill: RICH_SKILLS.find((s) => s.id === "deepseek-qwen")!, colSpan: "col-span-6 sm:col-span-4" },
      ],
      row2: [
        { skill: RICH_SKILLS.find((s) => s.id === "local-agent")!, colSpan: "col-span-12 sm:col-span-6" },
        { skill: RICH_SKILLS.find((s) => s.id === "on-prem-nvidia")!, colSpan: "col-span-12 sm:col-span-6" },
      ],
    },
  ];

  // OCD-Precision Skill Pill: Rigid grid width, zero layout shifts, floating hover/tap popup tooltip
  const renderGridSkill = (item: GridSkillItem, tooltipAlignClass: string) => {
    const { skill, colSpan } = item;
    const isSelected = activeHighlight.id === skill.id;
    const isTooltipOpen = openTooltipId === skill.id;
    const tooltipVisibility = isTooltipOpen
      ? "opacity-100 translate-y-0"
      : "opacity-0 translate-y-1 group-hover/pill:opacity-100 group-hover/pill:translate-y-0";

    return (
      <div
        key={skill.id}
        data-skill-pill
        className={`${colSpan} relative group/pill hover:z-30 ${isTooltipOpen ? "z-30" : ""}`}
      >
        <button
          onClick={() => {
            setActiveHighlight(skill);
            setOpenTooltipId((prev) => (prev === skill.id ? null : skill.id));
          }}
          aria-expanded={isTooltipOpen}
          className={`relative w-full h-11 px-2 sm:px-3 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 sm:gap-2.5 text-xs text-white/90 cursor-pointer overflow-hidden ${
            isSelected
              ? "bg-stage-pill-active border border-white/40 shadow-[0_0_20px_rgb(var(--glow)/0.16),inset_0_1px_1px_rgb(var(--glow)/0.3)]"
              : "bg-stage-pill hover:bg-stage-pill-hover border border-white/[0.1] hover:border-white/35 hover:shadow-[0_0_20px_rgb(var(--glow)/0.16),inset_0_1px_1px_rgb(var(--glow)/0.3)]"
          }`}
        >
          {/* Surface Shiny Specular Sheen (Sweeps diagonally on hover) */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-white/[0.14] to-transparent shine-sheen-bar pointer-events-none -translate-x-[150%]" />
          </div>

          {/* Traveling Radiant Glowing Beam on Border (Firefox & Chromium compatible) */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none rounded-xl overflow-visible opacity-0 group-hover/pill:opacity-100 transition-opacity duration-300"
            style={{ zIndex: 1 }}
            aria-hidden="true"
          >
            <rect
              x="0"
              y="0"
              width="100%"
              height="100%"
              rx="12"
              fill="none"
              stroke="rgb(var(--ink) / 0.9)"
              strokeWidth="1.5"
              strokeDasharray="60 300"
              className="glow-beam-rect group-hover/pill:animate-glow-beam"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {/* Core Icon with Apple iOS Delete App Jiggle Mode */}
          <div className="relative z-[2] flex-shrink-0 core-icon-container group-hover/pill:animate-ios-jiggle">
            <TechIcon skill={skill} size="sm" />
          </div>

          <span className="relative z-[2] font-semibold text-xs tracking-tight text-white/90 group-hover/pill:text-white truncate">
            {skill.shortName}
          </span>
        </button>

        {/* Floating Pop-up Tooltip: Hover or Tap, Zero effect on pill width or layout, anchored within card bounds */}
        <div
          role="tooltip"
          className={`absolute bottom-full mb-2 w-max pointer-events-none z-50 transition-all duration-200 ${tooltipAlignClass} ${tooltipVisibility}`}
        >
          <div className="px-3.5 py-2 rounded-xl bg-stage border border-white/20 shadow-[0_12px_28px_rgb(0_0_0/0.35)] backdrop-blur-xl text-left">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-bold text-xs text-white">
                {skill.fullName}
              </span>
              <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border uppercase font-medium accent-badge ${CATEGORY_ACCENT[skill.category]}`}>
                {skill.tag}
              </span>
            </div>
            <div className="text-[10px] font-mono text-white/65 mt-1">
              <span>{skill.experience} production tenure</span>
            </div>
          </div>
        </div>
        {/* Caret stays centered over the pill even when the box is left/right-anchored */}
        <div
          aria-hidden="true"
          className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-1 w-2 h-2 rotate-45 bg-stage border-r border-b border-white/20 pointer-events-none z-[51] transition-all duration-200 ${tooltipVisibility}`}
        />
      </div>
    );
  };

  const renderGridRow = (items: GridSkillItem[]) => {
    let mobileCol = 0;
    let smCol = 0;

    return items.map((item) => {
      const mobileMatch = item.colSpan.match(/\bcol-span-(\d+)\b/);
      const smMatch = item.colSpan.match(/\bsm:col-span-(\d+)\b/);
      const mobileSpan = mobileMatch ? Number(mobileMatch[1]) : 12;
      const smSpan = smMatch ? Number(smMatch[1]) : mobileSpan;

      if (mobileCol + mobileSpan > 12) {
        mobileCol = 0;
      }
      if (smCol + smSpan > 12) {
        smCol = 0;
      }

      let mobileAlign: string;
      if (mobileSpan >= 12) {
        mobileAlign = "left-1/2 -translate-x-1/2 max-w-full";
      } else if (mobileCol === 0) {
        mobileAlign = "left-0 max-w-[calc(200%+0.625rem)]";
      } else if (mobileCol + mobileSpan >= 12) {
        mobileAlign = "right-0 max-w-[calc(200%+0.625rem)]";
      } else {
        mobileAlign = "left-1/2 -translate-x-1/2 max-w-[calc(200%+0.625rem)]";
      }

      let smAlign: string;
      if (smSpan >= 12) {
        smAlign = "sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:max-w-xs";
      } else if (smCol === 0) {
        smAlign = "sm:left-0 sm:right-auto sm:translate-x-0 sm:max-w-xs";
      } else if (smCol + smSpan >= 12) {
        smAlign = "sm:left-auto sm:right-0 sm:translate-x-0 sm:max-w-xs";
      } else {
        smAlign = "sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:max-w-xs";
      }

      mobileCol = (mobileCol + mobileSpan) % 12;
      smCol = (smCol + smSpan) % 12;

      return renderGridSkill(item, `${mobileAlign} ${smAlign}`);
    });
  };

  return (
    <div className="space-y-5 md:space-y-6">
      {/* Title + moving tech ribbons: side by side on desktop, stacked when narrow */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-10">
      {header && <div className="shrink-0">{header}</div>}
      {/* Dual Infinite Marquee Ribbons ("Iconic Moving Box") */}
      <div className="relative flex-1 min-w-0 py-4 overflow-hidden rounded-2xl bg-stage border border-white/10">
        {/* Left & Right gradient fade masks */}
        <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-stage to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-stage to-transparent z-10 pointer-events-none" />

        {/* Track 1: Moving Left */}
        {/* Four copies, scrolled by half: the loop point is invisible and takes twice as long to come around */}
        <div className="animate-marquee mb-4" style={{ animationDuration: "110s" }}>
          {[...track1, ...track1, ...track1, ...track1].map((skill, index) => (
            <div
              key={`${skill.id}-t1-${index}`}
              onClick={() => setActiveHighlight(skill)}
              className="mr-4 flex items-center gap-3 px-4 py-2 rounded-full bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 hover:border-white/25 transition-all flex-shrink-0 cursor-pointer group shadow-sm"
            >
              <TechIcon skill={skill} size="sm" />
              <span className="text-xs font-semibold text-white/90 group-hover:text-white whitespace-nowrap">
                {skill.marqueeName || skill.fullName || skill.name}
              </span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border accent-badge ${CATEGORY_ACCENT[skill.category]}`}>
                {skill.tag}
              </span>
            </div>
          ))}
        </div>

        {/* Track 2: Moving in Reverse */}
        <div
          className="animate-marquee"
          style={{ animationDirection: "reverse", animationDuration: "125s" }}
        >
          {[...track2, ...track2, ...track2, ...track2].map((skill, index) => (
            <div
              key={`${skill.id}-t2-${index}`}
              onClick={() => setActiveHighlight(skill)}
              className="mr-4 flex items-center gap-3 px-4 py-2 rounded-full bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 hover:border-white/25 transition-all flex-shrink-0 cursor-pointer group shadow-sm"
            >
              <TechIcon skill={skill} size="sm" />
              <span className="text-xs font-semibold text-white/90 group-hover:text-white whitespace-nowrap">
                {skill.marqueeName || skill.fullName || skill.name}
              </span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border accent-badge ${CATEGORY_ACCENT[skill.category]}`}>
                {skill.tag}
              </span>
            </div>
          ))}
        </div>
      </div>
      </div>

      {/* Holographic Category Cards (Sleek Dark Obsidian Cards with 2px Top Accent Line - No Light Leaking!) */}
      <div className="grid grid-cols-1 min-[1440px]:grid-cols-2 gap-4 md:gap-5">
        {categories.map((cat) => (
          <div
            key={cat.title}
            className={`${cat.accent} relative p-5 sm:p-7 rounded-3xl bg-stage border border-[rgb(var(--accent)/0.22)] hover:border-[rgb(var(--accent)/0.5)] transition-colors duration-300 shadow-[0_18px_40px_-24px_rgb(0_0_0/0.45)] flex flex-col justify-between`}
            style={{ backgroundImage: "radial-gradient(120% 60% at 0% 0%, rgb(var(--accent) / 0.07), transparent 60%)" }}
          >
            <div>
              {/* Header */}
              <div className="relative z-10 flex items-center justify-between gap-3 pb-4 mb-4 border-b border-white/10">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="shrink-0 p-2.5 sm:p-3 rounded-2xl border accent-badge">
                    {cat.icon}
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                      {cat.title}
                    </h3>
                  </div>
                </div>

                <span className="shrink-0 whitespace-nowrap inline-flex items-center justify-center text-center text-xs font-mono px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-white/60 leading-none">
                  {cat.totalCount} Cores
                </span>
              </div>

              {/* Summary Description with Consistent Height across Cards */}
              <p className="relative z-10 text-xs sm:text-sm text-white/60 mb-6 leading-relaxed min-h-[44px] flex items-center">
                {cat.summary}
              </p>
            </div>

            {/* Exactly 2 Clean Structured Rows in 12-Column Grid */}
            <div className="relative z-10 space-y-2.5">
              {/* Row 1 (12 Columns Total) */}
              <div className="grid grid-cols-12 gap-2.5">
                {renderGridRow(cat.row1)}
              </div>

              {/* Row 2 (12 Columns Total) */}
              <div className="grid grid-cols-12 gap-2.5">
                {renderGridRow(cat.row2)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
