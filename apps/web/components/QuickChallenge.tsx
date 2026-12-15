"use client";

import Link from "next/link";
import { useState } from "react";
import {
  IconArrowRight,
  IconCheck,
  IconRotateCcw,
  IconX,
} from "@/components/Icons";
import { QUICK_CHALLENGES, appPath } from "@/lib/config";

export function QuickChallenge() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedById, setSelectedById] = useState<Record<string, string>>({});
  const [checkedById, setCheckedById] = useState<Record<string, boolean>>({});

  const current = QUICK_CHALLENGES[activeIndex];
  const selectedOption = selectedById[current.id] ?? "";
  const isChecked = Boolean(checkedById[current.id]);
  const isCorrect = isChecked && selectedOption === current.correctOptionId;

  const answeredCount = QUICK_CHALLENGES.filter(
    (item) => checkedById[item.id],
  ).length;
  const correctCount = QUICK_CHALLENGES.filter(
    (item) =>
      checkedById[item.id] && selectedById[item.id] === item.correctOptionId,
  ).length;

  function selectOption(optionId: string) {
    if (isChecked) return;
    setSelectedById((prev) => ({ ...prev, [current.id]: optionId }));
  }

  function checkAnswer() {
    if (!selectedOption) return;
    setCheckedById((prev) => ({ ...prev, [current.id]: true }));
  }

  function resetAll() {
    setSelectedById({});
    setCheckedById({});
    setActiveIndex(0);
  }

  return (
    <div className="mt-10 overflow-hidden rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]">
      {/* Top tab bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ll-border)] bg-[var(--ll-canvas)] px-4 pt-3 sm:px-6">
        <div
          role="tablist"
          aria-label="Pilih soal latihan cepat"
          className="-mb-px flex items-center gap-1 overflow-x-auto"
        >
          {QUICK_CHALLENGES.map((item, idx) => {
            const active = idx === activeIndex;
            const checked = Boolean(checkedById[item.id]);
            const passed =
              checked && selectedById[item.id] === item.correctOptionId;

            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`quick-tab-${item.id}`}
                aria-selected={active}
                aria-controls={`quick-panel-${item.id}`}
                onClick={() => setActiveIndex(idx)}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-[13.5px] transition-colors duration-150 ${
                  active
                    ? "border-[var(--ll-primary)] font-medium text-[var(--ll-text)]"
                    : "border-transparent text-[var(--ll-text-secondary)] hover:border-[var(--ll-border)] hover:text-[var(--ll-text)]"
                }`}
              >
                <span className="font-mono text-[11.5px] text-[var(--ll-text-secondary)]">
                  {item.number}
                </span>
                <span>{item.relatedTitle}</span>
                {checked && (
                  <span
                    aria-label={passed ? "Jawaban benar" : "Jawaban salah"}
                    className={
                      passed
                        ? "text-[var(--ll-success)]"
                        : "text-[var(--ll-error)]"
                    }
                  >
                    {passed ? <IconCheck size={13} /> : <IconX size={13} />}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 pb-2.5 text-[12px] text-[var(--ll-text-secondary)]">
          <span className="font-mono tabular-nums">
            Skor: {correctCount}/{QUICK_CHALLENGES.length}
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 font-medium text-[var(--ll-text)] hover:text-[var(--ll-text-secondary)]"
            >
              <IconRotateCcw size={12} />
              <span>Ulangi</span>
            </button>
          )}
        </div>
      </div>

      {/* Main split panel */}
      <div
        role="tabpanel"
        id={`quick-panel-${current.id}`}
        aria-labelledby={`quick-tab-${current.id}`}
        className="grid grid-cols-1 lg:grid-cols-12"
      >
        {/* Left: Code snippet */}
        <div className="ll-dark-surface flex flex-col justify-between bg-[var(--ll-editor-canvas)] p-6 text-[var(--ll-editor-text)] lg:col-span-6 lg:p-7">
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-[var(--ll-editor-border)] pb-3 text-[12px]">
              <span className="font-mono text-[var(--ll-editor-secondary)]">
                {current.category}
              </span>
              <span className="font-mono text-[11px] text-[var(--ll-editor-secondary)]">
                Penilaian deterministik · tanpa eksekusi palsu
              </span>
            </div>

            <h3 className="mt-4 text-[19px] font-semibold tracking-tight text-[var(--ll-editor-text)]">
              {current.title}
            </h3>

            <p className="mt-2 text-[13.5px] leading-[1.6] text-[var(--ll-editor-secondary)]">
              {current.prompt}
            </p>

            <pre className="mt-4 overflow-x-auto rounded-[8px] border border-[var(--ll-editor-border)] bg-[var(--ll-editor-surface)] p-4 font-mono text-[12.5px] leading-[1.65] text-[var(--ll-editor-text)]">
              {current.code}
            </pre>
          </div>

          <p className="mt-5 border-t border-[var(--ll-editor-border)] pt-3.5 text-[12px] text-[var(--ll-editor-secondary)]">
            Terinspirasi dari pola jebakan nyata pada soal{" "}
            <Link
              href={`/challenges/${current.relatedSlug}`}
              className="font-medium text-[var(--ll-editor-text)] underline underline-offset-4 hover:text-white"
            >
              {current.relatedTitle}
            </Link>
            .
          </p>
        </div>

        {/* Right: Deterministic choices & feedback */}
        <div className="flex flex-col justify-between p-6 lg:col-span-6 lg:p-7">
          <div>
            <fieldset>
              <legend className="text-[12.5px] font-medium text-[var(--ll-text-secondary)]">
                Pilih satu jawaban yang tepat
              </legend>

              <div className="mt-3 space-y-2.5">
                {current.options.map((option) => {
                  const isSelected = selectedOption === option.id;
                  const isCorrectOption = option.id === current.correctOptionId;

                  let stateClasses =
                    "border-[var(--ll-border)] bg-[var(--ll-surface)] text-[var(--ll-text)] hover:border-[var(--ll-outline)] hover:bg-[var(--ll-canvas)]";

                  if (isChecked) {
                    if (isCorrectOption) {
                      stateClasses =
                        "border-[var(--ll-success)] bg-[var(--ll-canvas)] text-[var(--ll-text)]";
                    } else if (isSelected && !isCorrectOption) {
                      stateClasses =
                        "border-[var(--ll-error)] bg-[var(--ll-canvas)] text-[var(--ll-text)]";
                    } else {
                      stateClasses =
                        "border-[var(--ll-border)] bg-[var(--ll-surface)] text-[var(--ll-text-secondary)] opacity-75";
                    }
                  } else if (isSelected) {
                    stateClasses =
                      "border-[var(--ll-primary)] bg-[var(--ll-muted)]/70 text-[var(--ll-text)]";
                  }

                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={isChecked}
                      aria-pressed={isSelected}
                      onClick={() => selectOption(option.id)}
                      className={`flex w-full items-center justify-between gap-3 rounded-[8px] border px-4 py-3 text-left text-[13.5px] transition-colors duration-150 disabled:cursor-default ${stateClasses}`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] border border-[var(--ll-border)] bg-[var(--ll-surface)] font-mono text-[11.5px] font-medium uppercase text-[var(--ll-text)]">
                          {option.id}
                        </span>
                        <span className="font-mono text-[13px]">
                          {option.label}
                        </span>
                      </span>

                      {isChecked && isCorrectOption && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-medium text-[var(--ll-success)]">
                          <IconCheck size={14} />
                          <span>Tepat</span>
                        </span>
                      )}
                      {isChecked && isSelected && !isCorrectOption && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-medium text-[var(--ll-error)]">
                          <IconX size={14} />
                          <span>Kurang tepat</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Feedback block after deterministic check */}
            {isChecked && (
              <div
                role="status"
                className="mt-5 rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] p-4 text-[13.5px] leading-[1.6]"
              >
                <p
                  className={`font-semibold ${
                    isCorrect
                      ? "text-[var(--ll-success)]"
                      : "text-[var(--ll-error)]"
                  }`}
                >
                  {isCorrect
                    ? "Benar — analisis kasus batasmu tepat."
                    : "Belum tepat — perhatikan perilaku kode berikut:"}
                </p>
                <p className="mt-1.5 text-[var(--ll-text)]">
                  {current.explanation}
                </p>
              </div>
            )}
          </div>

          {/* Actions footer */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ll-border)] pt-5">
            {!isChecked ? (
              <button
                type="button"
                disabled={!selectedOption}
                onClick={checkAnswer}
                className="inline-flex h-10 items-center rounded-[6px] bg-[var(--ll-primary)] px-4 text-[13.5px] font-medium text-[var(--ll-primary-fg)] transition-colors duration-150 hover:bg-black disabled:cursor-not-allowed disabled:opacity-45"
              >
                Periksa jawaban
              </button>
            ) : activeIndex < QUICK_CHALLENGES.length - 1 ? (
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => prev + 1)}
                className="inline-flex h-10 items-center gap-1.5 rounded-[6px] bg-[var(--ll-primary)] px-4 text-[13.5px] font-medium text-[var(--ll-primary-fg)] transition-colors duration-150 hover:bg-black"
              >
                <span>Soal berikutnya</span>
                <IconArrowRight size={14} />
              </button>
            ) : (
              <a
                href={appPath(`/app/challenges/${current.relatedSlug}`)}
                className="inline-flex h-10 items-center gap-1.5 rounded-[6px] bg-[var(--ll-primary)] px-4 text-[13.5px] font-medium text-[var(--ll-primary-fg)] transition-colors duration-150 hover:bg-black"
              >
                <span>Tulis solusinya di workspace</span>
                <IconArrowRight size={14} />
              </a>
            )}

            <Link
              href={`/challenges/${current.relatedSlug}`}
              className="text-[13px] font-medium text-[var(--ll-text-secondary)] underline underline-offset-4 hover:text-[var(--ll-text)]"
            >
              Baca deskripsi penuh {current.relatedTitle}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
