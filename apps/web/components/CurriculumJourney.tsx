"use client";

import Link from "next/link";
import { useState } from "react";
import { IconArrowRight, IconChevronDown } from "@/components/Icons";
import { CURRICULUM_STAGES } from "@/lib/config";

export function CurriculumJourney() {
  const [openStage, setOpenStage] = useState<string>(
    CURRICULUM_STAGES[0].number,
  );

  function toggle(stageNumber: string) {
    setOpenStage((prev) => (prev === stageNumber ? "" : stageNumber));
  }

  return (
    <div className="mt-8">
      <ol className="relative space-y-3">
        {CURRICULUM_STAGES.map((stage, index) => {
          const isOpen = openStage === stage.number;
          const isLast = index === CURRICULUM_STAGES.length - 1;
          const panelId = `curriculum-stage-${stage.number}`;

          return (
            <li key={stage.number} className="relative flex gap-4">
              {/* Vertical chapter number & subtle connector rail */}
              <div className="hidden flex-col items-center pt-4 sm:flex">
                <span
                  aria-hidden="true"
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-mono text-[12px] font-semibold tabular-nums transition-colors duration-150 ${
                    isOpen
                      ? "border-[var(--ll-primary)] bg-[var(--ll-primary)] text-[var(--ll-primary-fg)]"
                      : "border-[var(--ll-border)] bg-[var(--ll-surface)] text-[var(--ll-text-secondary)]"
                  }`}
                >
                  {stage.number}
                </span>
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="mt-1.5 w-px flex-1 bg-[var(--ll-border)]"
                  />
                )}
              </div>

              {/* Stage collapsible row */}
              <div
                className={`min-w-0 flex-1 overflow-hidden rounded-[10px] border bg-[var(--ll-surface)] transition-colors duration-150 ${
                  isOpen
                    ? "border-[var(--ll-outline)]"
                    : "border-[var(--ll-border)]"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(stage.number)}
                  className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition-colors duration-150 hover:bg-[var(--ll-muted)]/40"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[var(--ll-text-secondary)]">
                      <span className="font-mono font-semibold text-[var(--ll-text)] sm:hidden">
                        {stage.number}
                      </span>
                      <span className="font-mono">{stage.days}</span>
                      <span
                        aria-hidden="true"
                        className="text-[var(--ll-border)]"
                      >
                        ·
                      </span>
                      <span className="font-mono">
                        {stage.challengeCountLabel}
                      </span>
                    </div>
                    <h3 className="mt-1 text-[17px] font-semibold tracking-tight text-[var(--ll-text)]">
                      {stage.title}
                    </h3>
                    <p className="mt-1 max-w-[68ch] text-[13.5px] leading-[1.55] text-[var(--ll-text-secondary)]">
                      {stage.summary}
                    </p>
                  </div>

                  <IconChevronDown
                    size={16}
                    className={`mt-1.5 shrink-0 text-[var(--ll-text-secondary)] transition-transform duration-150 ${
                      isOpen ? "rotate-180 text-[var(--ll-text)]" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div
                    id={panelId}
                    className="grid grid-cols-1 gap-5 border-t border-[var(--ll-border)] bg-[var(--ll-canvas)]/70 px-5 py-4 md:grid-cols-12"
                  >
                    <div className="md:col-span-7">
                      <p className="text-[11.5px] font-medium text-[var(--ll-text-secondary)]">
                        {stage.sampleLinks.length > 0
                          ? "Contoh soal publik di tahap ini"
                          : "Komponen latihan tahap ini"}
                      </p>

                      {stage.sampleLinks.length > 0 ? (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {stage.sampleLinks.map((item) => (
                            <Link
                              key={item.slug}
                              href={`/challenges/${item.slug}`}
                              className="rounded-[5px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-2.5 py-1 text-[12.5px] text-[var(--ll-text)] transition-colors duration-150 hover:border-[var(--ll-outline)] hover:bg-[var(--ll-muted)]"
                            >
                              {item.title}
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {stage.topics.map((topic) => (
                            <span
                              key={topic}
                              className="rounded-[5px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-2.5 py-1 text-[12.5px] text-[var(--ll-text)]"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      )}

                      {stage.topicSlugs.length > 0 ? (
                        <Link
                          href={`/challenges?topic=${stage.topicSlugs[0]}`}
                          className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-medium text-[var(--ll-text)] underline underline-offset-4 hover:text-[var(--ll-text-secondary)]"
                        >
                          <span>Buka daftar soal tahap ini</span>
                          <IconArrowRight size={13} />
                        </Link>
                      ) : (
                        <Link
                          href="/interview"
                          className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-medium text-[var(--ll-text)] underline underline-offset-4 hover:text-[var(--ll-text-secondary)]"
                        >
                          <span>Lihat rincian simulasi assessment</span>
                          <IconArrowRight size={13} />
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-[var(--ll-border)] pt-3 md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-5">
                      <p className="text-[11.5px] font-medium text-[var(--ll-text-secondary)]">
                        Fokus hasil belajar
                      </p>
                      <p className="mt-1.5 text-[13px] leading-[1.55] text-[var(--ll-text)]">
                        {stage.outcome}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <p className="mt-5 text-[12.5px] text-[var(--ll-text-secondary)]">
        Rentang 90 hari merupakan saran ritme latihan berdasarkan target waktu
        harian dan antrean review—bukan klaim jaminan kelulusan interview.
      </p>
    </div>
  );
}
