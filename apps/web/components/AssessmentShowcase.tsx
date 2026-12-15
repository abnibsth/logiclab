import {
  IconArrowRight,
  IconBookmark,
  IconCheck,
  IconLock,
  IconShieldCheck,
  IconTimer,
} from "@/components/Icons";
import { appPath } from "@/lib/config";

const ASSESSMENT_NAV_ITEMS = [
  { order: 1, title: "Odd or Even", state: "Terkumpul", active: false },
  { order: 2, title: "FizzBuzz", state: "Draft", active: false },
  { order: 3, title: "Discount Engine", state: "Belum", active: false },
  { order: 4, title: "Fix Infinite Loop", state: "Aktif", active: true },
];

export function AssessmentShowcase() {
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
      {/* Left: Factual assessment pack details & guarantees */}
      <div className="lg:col-span-5">
        <p className="text-[12.5px] font-medium text-[var(--ll-text-secondary)]">
          Simulasi technical assessment
        </p>
        <h2 className="mt-2 text-[30px] leading-[1.15] font-semibold tracking-[-0.02em] text-[var(--ll-text)] sm:text-[36px]">
          Uji konsistensi di bawah batas waktu nyata.
        </h2>
        <p className="mt-3 text-[15px] leading-[1.6] text-[var(--ll-text-secondary)]">
          Latih kemampuan mengatur waktu, memecah soal secara mandiri, dan
          memvalidasi solusi tanpa bantuan hint maupun editorial.
        </p>

        {/* Actual available package specification */}
        <div className="mt-6 rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-5">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-[16px] font-semibold text-[var(--ll-text)]">
              Foundation Coding Assessment
            </h3>
            <span className="font-mono text-[12px] text-[var(--ll-text-secondary)]">
              JavaScript
            </span>
          </div>
          <p className="mt-1 text-[13px] text-[var(--ll-text-secondary)]">
            3 soal fungsi dasar/mudah + 1 soal debugging kode.
          </p>

          <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-[var(--ll-border)] pt-3.5 text-[12.5px]">
            <div>
              <dt className="text-[var(--ll-text-secondary)]">Durasi</dt>
              <dd className="mt-0.5 font-mono font-medium text-[var(--ll-text)]">
                30 menit
              </dd>
            </div>
            <div>
              <dt className="text-[var(--ll-text-secondary)]">Jumlah</dt>
              <dd className="mt-0.5 font-mono font-medium text-[var(--ll-text)]">
                4 soal
              </dd>
            </div>
            <div>
              <dt className="text-[var(--ll-text-secondary)]">Level</dt>
              <dd className="mt-0.5 font-medium text-[var(--ll-text)]">
                Dasar – Mudah
              </dd>
            </div>
          </dl>
        </div>

        <ul className="mt-6 space-y-3 text-[13.5px] leading-[1.55] text-[var(--ll-text-secondary)]">
          <li className="flex items-start gap-2.5">
            <IconTimer
              size={16}
              className="mt-0.5 shrink-0 text-[var(--ll-text)]"
            />
            <span>
              Timer dikendalikan oleh server, tidak dapat dijeda, dan tetap
              akurat meskipun halaman dimuat ulang.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <IconLock
              size={16}
              className="mt-0.5 shrink-0 text-[var(--ll-text)]"
            />
            <span>
              Hint, editorial, dan detail kasus uji tersembunyi dinonaktifkan
              otomatis selama sesi berlangsung.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <IconCheck
              size={16}
              className="mt-0.5 shrink-0 text-[var(--ll-text)]"
            />
            <span>
              Draft tersimpan terakhir dikumpulkan otomatis ketika batas waktu
              berakhir.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <IconShieldCheck
              size={16}
              className="mt-0.5 shrink-0 text-[var(--ll-text)]"
            />
            <span>
              Sesi baru ditahan jika layanan eksekusi sedang offline, dan
              gangguan layanan di tengah sesi tidak dinilai sebagai jawaban
              salah.
            </span>
          </li>
        </ul>

        <div className="mt-7">
          <a
            href={appPath("/app/assessments")}
            className="inline-flex h-10 items-center gap-2 rounded-[6px] bg-[var(--ll-primary)] px-4 text-[13.5px] font-medium text-[var(--ll-primary-fg)] transition-colors duration-150 hover:bg-black"
          >
            <span>Lihat halaman simulasi</span>
            <IconArrowRight size={14} />
          </a>
        </div>
      </div>

      {/* Right: Faithful assessment workspace preview */}
      <figure
        aria-label="Pratinjau ruang kerja simulasi Foundation Coding Assessment"
        className="overflow-hidden rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] lg:col-span-7"
      >
        {/* Top bar */}
        <div
          aria-hidden="true"
          className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 py-2.5 text-[12px]"
        >
          <div className="flex items-center gap-3">
            <span className="font-semibold text-[var(--ll-text)]">
              Foundation Coding Assessment
            </span>
            <span className="hidden text-[var(--ll-text-secondary)] sm:inline">
              Hint &amp; editorial nonaktif
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--ll-border)] px-2.5 py-1 font-mono text-[12px] font-semibold text-[var(--ll-text)] tabular-nums">
              <IconTimer size={13} />
              <span>24:18</span>
            </span>
            <span className="rounded-[5px] border border-[var(--ll-outline)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--ll-text)]">
              Selesai tes
            </span>
          </div>
        </div>

        {/* Question navigator */}
        <div
          aria-hidden="true"
          className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ll-border)] bg-[var(--ll-canvas)] px-4 py-2 text-[11.5px]"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {ASSESSMENT_NAV_ITEMS.map((q) => (
              <span
                key={q.order}
                className={`rounded-[5px] border px-2.5 py-1 ${
                  q.active
                    ? "border-[var(--ll-primary)] bg-[var(--ll-primary)] font-medium text-[var(--ll-primary-fg)]"
                    : "border-[var(--ll-border)] bg-[var(--ll-surface)] text-[var(--ll-text)]"
                }`}
              >
                {q.order}. {q.title}{" "}
                <span className="opacity-70">({q.state})</span>
              </span>
            ))}
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] text-[var(--ll-text-secondary)]">
            <IconBookmark size={12} />
            <span>Tandai</span>
          </span>
        </div>

        {/* Split workspace preview */}
        <div
          aria-hidden="true"
          className="grid grid-cols-1 sm:grid-cols-12"
        >
          <div className="border-b border-[var(--ll-border)] bg-[var(--ll-surface)] p-4 sm:col-span-5 sm:border-r sm:border-b-0">
            <p className="text-[11px] text-[var(--ll-text-secondary)]">
              Soal 4 dari 4 · Dasar · 100 poin
            </p>
            <p className="mt-1 text-[15px] font-semibold text-[var(--ll-text)]">
              Fix Infinite Loop
            </p>
            <p className="mt-2 font-mono text-[11px] text-[var(--ll-text)]">
              <span className="rounded bg-[var(--ll-muted)] px-1.5 py-0.5">
                countdown(start)
              </span>
            </p>
            <p className="mt-2.5 text-[12px] leading-[1.55] text-[var(--ll-text-secondary)]">
              Fungsi seharusnya mengembalikan hitungan mundur dari{" "}
              <code className="font-mono text-[var(--ll-text)]">start</code>{" "}
              sampai <code className="font-mono text-[var(--ll-text)]">0</code>{" "}
              inklusif. Perbaiki bug terminasi pada kode awal.
            </p>
            <div className="mt-3 rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] p-2.5 font-mono text-[11px] text-[var(--ll-text)]">
              <p className="text-[var(--ll-text-secondary)]">Input: start = 3</p>
              <p className="mt-0.5">Output: [3, 2, 1, 0]</p>
            </div>
          </div>

          <div className="flex flex-col bg-[var(--ll-editor-canvas)] text-[var(--ll-editor-text)] sm:col-span-7">
            <div className="flex items-center justify-between border-b border-[var(--ll-editor-border)] bg-[var(--ll-editor-surface)] px-3.5 py-2 text-[11px]">
              <span className="font-mono">solution.js</span>
              <div className="flex items-center gap-1.5">
                <span className="rounded border border-[var(--ll-editor-border)] px-2 py-0.5 text-[var(--ll-editor-text)]">
                  Run publik
                </span>
                <span className="rounded bg-[var(--ll-editor-text)] px-2 py-0.5 font-medium text-[var(--ll-text)]">
                  Submit jawaban
                </span>
              </div>
            </div>

            <pre className="overflow-x-auto p-3.5 font-mono text-[11.5px] leading-[1.65] text-[var(--ll-editor-text)]">
              {`function countdown(start) {
  if (start < 0) return [];
  const result = [];
  let current = start;
  while (current >= 0) {
    result.push(current);
    // Bug: nilai current menjauh dari 0
    current = current + 1;
  }
  return result;
}`}
            </pre>

            <div className="mt-auto border-t border-[var(--ll-editor-border)] bg-[var(--ll-editor-surface)] px-3.5 py-2.5 text-[11px] text-[var(--ll-editor-secondary)]">
              Jawaban tersimpan otomatis · skor per soal berbobot test case
              wajib
            </div>
          </div>
        </div>

        <figcaption className="border-t border-[var(--ll-border)] bg-[var(--ll-canvas)] px-4 py-2 text-[11.5px] text-[var(--ll-text-secondary)]">
          Pratinjau antarmuka sesi simulasi — paket Foundation (4 soal, 30
          menit).
        </figcaption>
      </figure>
    </div>
  );
}
