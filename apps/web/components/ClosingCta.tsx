import Link from "next/link";
import { IconArrowRight } from "@/components/Icons";
import { appPath } from "@/lib/config";

interface ClosingCtaProps {
  headline?: string;
  description?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  secondaryExternal?: boolean;
}

export function ClosingCta({
  headline = "Kemampuan dibangun, bukan dihafal.",
  description = "Mulai dari satu soal hari ini, uji logikamu terhadap test case nyata, dan ulangi sampai kamu mampu menyelesaikannya secara mandiri.",
  secondaryHref = "/challenges",
  secondaryLabel = "Jelajahi 40 soal",
  secondaryExternal = false,
}: ClosingCtaProps) {
  return (
    <section className="border-t border-[var(--ll-border)] px-6 py-14 lg:px-10 lg:py-16">
      <div className="ll-dark-surface mx-auto max-w-[1360px] rounded-[12px] border border-[var(--ll-editor-border)] bg-[var(--ll-editor-canvas)] px-7 py-12 text-[var(--ll-editor-text)] sm:px-12 lg:px-16 lg:py-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="font-mono text-[12px] text-[var(--ll-editor-secondary)]">
              Think first. Code better.
            </p>
            <h2 className="mt-3 text-[clamp(28px,3.6vw,44px)] leading-[1.1] font-semibold tracking-[-0.025em] text-[var(--ll-editor-text)]">
              {headline}
            </h2>
            <p className="mt-3.5 max-w-[54ch] text-[15px] leading-[1.6] text-[var(--ll-editor-secondary)]">
              {description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end">
            <a
              href={appPath("/register")}
              className="inline-flex h-11 items-center gap-2 rounded-[6px] bg-[var(--ll-editor-text)] px-5 text-[14px] font-medium text-[var(--ll-text)] transition-colors duration-150 hover:bg-white"
            >
              <span>Mulai latihan</span>
              <IconArrowRight size={15} />
            </a>
            {secondaryExternal ? (
              <a
                href={secondaryHref}
                className="inline-flex h-11 items-center rounded-[6px] border border-[var(--ll-editor-border)] px-5 text-[14px] font-medium text-[var(--ll-editor-text)] transition-colors duration-150 hover:bg-[var(--ll-editor-surface)]"
              >
                {secondaryLabel}
              </a>
            ) : (
              <Link
                href={secondaryHref}
                className="inline-flex h-11 items-center rounded-[6px] border border-[var(--ll-editor-border)] px-5 text-[14px] font-medium text-[var(--ll-editor-text)] transition-colors duration-150 hover:bg-[var(--ll-editor-surface)]"
              >
                {secondaryLabel}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
