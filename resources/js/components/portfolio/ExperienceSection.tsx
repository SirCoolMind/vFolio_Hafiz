import React from "react";
import { PORTFOLIO_DATA } from "@/data/portfolio-data";
import { ZoomablePhoto } from "./Lightbox";

export const ExperienceSection: React.FC = () => {
  return (
    <section
      id="experience"
      className="section-panel text-white px-5 md:px-12 py-6 md:py-9"
    >
      <div className="max-w-7xl mx-auto">
        {/* Editorial-style Numbered Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 md:gap-6 mb-5 md:mb-7">
          <div>
            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-xs font-mono font-bold tracking-widest text-white/65">
                (03)
              </span>
              <span className="font-serif italic text-lg text-white/60">
                the journey
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-light tracking-tight text-white">
              Work <span className="font-bold">experience</span>
            </h2>
          </div>

          <p className="text-sm md:text-base text-white/60 font-sans max-w-md leading-relaxed">
            5+ years building Laravel, Vue.js and Node.js systems for government and enterprise clients, from national-scale data processing to award-winning platforms.
          </p>
        </div>

        {/* Chronological Career Timeline List with Alternating Images */}
        <div className="space-y-4 md:space-y-5">
          {PORTFOLIO_DATA.workExperience.map((exp, index) => {
            const isEven = index % 2 === 0;
            return (
              <div
                key={`${exp.company}-${exp.period}`}
                className="p-5 md:p-7 rounded-2xl md:rounded-3xl border border-white/10 bg-white/[0.02] hover:border-white/30 transition-all duration-300 group"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
                  {/* Text Details Column */}
                  <div className={`lg:col-span-7 flex flex-col justify-between ${!isEven && exp.image ? "lg:order-2" : "lg:order-1"}`}>
                    <div>
                      {/* Header row: Company, Role, Duration */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-white/10 mb-5">
                        <div>
                          <div className="flex flex-wrap items-center gap-3 mb-1">
                            <h3 className="text-2xl font-semibold tracking-tight text-white group-hover:text-emerald-400 transition-colors">
                              {exp.company}
                            </h3>
                            {exp.badge && (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider uppercase bg-white/10 text-white/90 border border-white/15">
                                {exp.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-medium text-white/80">
                            {exp.role}
                          </p>
                        </div>

                        <div className="flex flex-col sm:items-end gap-1 shrink-0">
                          <span className="text-xs font-mono font-semibold text-white bg-white/5 px-3 py-1 rounded-full border border-white/10 inline-block w-fit whitespace-nowrap">
                            {exp.period}
                          </span>
                          <span className="text-[11px] font-mono text-white/60 whitespace-nowrap">
                            {exp.location}
                          </span>
                        </div>
                      </div>

                      {/* Achievements and Responsibilities */}
                      <div className="space-y-2">
                        <span className="text-[10px] uppercase font-mono tracking-widest text-white/60 block mb-2">
                          Key Achievements &amp; Impact
                        </span>
                        <ul className="space-y-2">
                          {exp.description.map((item, i) => (
                            <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-white/70 leading-relaxed">
                              <span className="text-emerald-400 mt-1 text-[10px]">◆</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Technologies Applied */}
                    <div className="mt-5 pt-4 border-t border-white/5 flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-mono text-white/60 mr-1.5">
                        Stack:
                      </span>
                      {exp.tech.map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded text-[11px] font-mono bg-white/5 text-white/80 border border-white/10"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Photo Column */}
                  {exp.image && (
                    <div className={`lg:col-span-5 ${!isEven ? "lg:order-1" : "lg:order-2"}`}>
                      <ZoomablePhoto
                        src={exp.image}
                        alt={`${exp.company} team photo`}
                        caption={`${exp.imageCaption || `${exp.company} Team`} · ${exp.company}`}
                        className="relative w-full h-56 sm:h-64 lg:h-72 rounded-2xl overflow-hidden border border-white/15 bg-neutral-900 shadow-xl group/img"
                      >
                        <img
                          loading="lazy"
                          src={exp.image}
                          alt={`${exp.company} Team Photo`}
                          decoding="async"
                          className="w-full h-full object-cover object-center group-hover/img:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-coal/70 via-transparent to-transparent opacity-80" />
                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono text-snow/90 backdrop-blur-md bg-coal/60 px-3 py-1.5 rounded-lg border border-snow/15">
                          <span>{exp.imageCaption || `${exp.company} Team`}</span>
                        </div>
                      </ZoomablePhoto>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
