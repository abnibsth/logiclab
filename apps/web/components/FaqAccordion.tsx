"use client";

import { useState } from "react";
import { IconChevronDown } from "@/components/Icons";
import { FAQ_ITEMS, type FaqItem } from "@/lib/config";

interface FaqAccordionProps {
  items?: FaqItem[];
  showCategories?: boolean;
}

export function FaqAccordion({
  items = FAQ_ITEMS,
  showCategories = false,
}: FaqAccordionProps) {
  const categories = Array.from(new Set(items.map((item) => item.category)));
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const [openQuestion, setOpenQuestion] = useState<string | null>(
    items[0]?.question ?? null,
  );

  const visibleItems =
    showCategories && selectedCategory !== "Semua"
      ? items.filter((item) => item.category === selectedCategory)
      : items;

  function toggle(question: string) {
    setOpenQuestion((prev) => (prev === question ? null : question));
  }

  return (
    <div>
      {showCategories && categories.length > 1 && (
        <div
          role="tablist"
          aria-label="Filter kategori FAQ"
          className="mb-6 flex flex-wrap gap-1.5"
        >
          {["Semua", ...categories].map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedCategory(category);
                  const firstMatch =
                    category === "Semua"
                      ? items[0]
                      : items.find((item) => item.category === category);
                  setOpenQuestion(firstMatch?.question ?? null);
                }}
                className={`rounded-[6px] border px-3 py-1.5 text-[13px] transition-colors duration-150 ${
                  active
                    ? "border-[var(--ll-primary)] bg-[var(--ll-primary)] font-medium text-[var(--ll-primary-fg)]"
                    : "border-[var(--ll-border)] bg-[var(--ll-surface)] text-[var(--ll-text-secondary)] hover:border-[var(--ll-outline)] hover:text-[var(--ll-text)]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      )}

      <div className="divide-y divide-[var(--ll-border)] border-y border-[var(--ll-border)]">
        {visibleItems.map((item, index) => {
          const isOpen = openQuestion === item.question;
          const panelId = `faq-panel-${index}`;
          const buttonId = `faq-trigger-${index}`;

          return (
            <div key={item.question}>
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(item.question)}
                  className="flex w-full items-center justify-between gap-4 py-4 text-left text-[15px] font-medium text-[var(--ll-text)] transition-colors duration-150 hover:text-[var(--ll-text-secondary)]"
                >
                  <span>
                    {showCategories && (
                      <span className="mr-2.5 font-mono text-[11.5px] font-normal text-[var(--ll-text-secondary)]">
                        [{item.category}]
                      </span>
                    )}
                    {item.question}
                  </span>
                  <IconChevronDown
                    size={16}
                    className={`shrink-0 text-[var(--ll-text-secondary)] transition-transform duration-150 ${
                      isOpen ? "rotate-180 text-[var(--ll-text)]" : ""
                    }`}
                  />
                </button>
              </h3>

              {isOpen && (
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className="pb-5 pr-8 text-[14px] leading-[1.65] text-[var(--ll-text-secondary)]"
                >
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
