"use client";

import { useState } from "react";
import {
  IconCode2,
  IconFileText,
  IconLock,
  IconRotateCcw,
  IconTerminal,
} from "@/components/Icons";

interface WorkflowStep {
  id: string;
  number: string;
  title: string;
  description: string;
  previewLabel: string;
}

const STEPS: WorkflowStep[] = [
  {
    id: "understand",
    number: "01",
    title: "Pahami kontrak soal",
    description:
      "Baca spesifikasi fungsi, batasan input, dan contoh kasus batas sebelum menyentuh editor agar solusi dirancang secara sadar.",
    previewLabel: "Contoh tampilan deskripsi soal — Discount Engine",
  },
  {
    id: "write",
    number: "02",
    title: "Tulis solusi sendiri",
    description:
      "Kerjakan di editor fokus dengan penyimpanan draft otomatis. Hint 3 tahap dan editorial tetap tertutup kecuali kamu membukanya.",
    previewLabel: "Contoh tampilan editor & hint bertahap",
  },
  {
    id: "validate",
    number: "03",
    title: "Validasi dengan test case",
    description:
      "Gunakan Run code untuk menguji contoh publik atau input kustom, lalu Submit untuk evaluasi otomatis terhadap seluruh kasus batas tersembunyi.",
    previewLabel: "Struktur konsol pengujian deterministik",
  },
  {
    id: "review",
    number: "04",
    title: "Catat & jadwalkan pengulangan",
    description:
      "Simpan catatan kesalahan per soal. Sistem menjadwalkan pengulangan otomatis di hari ke-1, 3, 7, 14, dan 30 agar konsep tidak menguap.",
    previewLabel: "Contoh jadwal spaced repetition & bukti progres",
  },
];

export function WorkflowShowcase() {
  const [activeId, setActiveId] = useState<string>(STEPS[0].id);
  const activeStep = STEPS.find((step) => step.id === activeId) ?? STEPS[0];

  return (
    <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      {/* Left: 4 numbered steps */}
      <div
        role="tablist"
        aria-label="Tahapan cara kerja LogicLab"
        className="divide-y divide-[var(--ll-border)] border-y border-[var(--ll-border)] lg:col-span-5"
      >
        {STEPS.map((step) => {
          const isSelected = step.id === activeId;
          return (
            <button
              key={step.id}
              type="button"
              role="tab"
              id={`workflow-tab-${step.id}`}
              aria-selected={isSelected}
              aria-controls={`workflow-panel-${step.id}`}
              onClick={() => setActiveId(step.id)}
              className={`group relative flex w-full items-start gap-4 px-4 py-5 text-left transition-colors duration-150 ${
                isSelected
                  ? "bg-[var(--ll-surface)]"
                  : "hover:bg-[var(--ll-muted)]/60"
              }`}
            >
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 left-0 w-[2.5px] bg-[var(--ll-primary)]"
                />
              )}
              <span
                className={`mt-0.5 shrink-0 font-mono text-[12.5px] tabular-nums ${
                  isSelected
                    ? "font-semibold text-[var(--ll-text)]"
                    : "text-[var(--ll-text-secondary)]"
                }`}
              >
                {step.number}
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={`block text-[16px] tracking-tight ${
                    isSelected
                      ? "font-semibold text-[var(--ll-text)]"
                      : "font-medium text-[var(--ll-text)]"
                  }`}
                >
                  {step.title}
                </span>
                <span className="mt-1.5 block text-[13.5px] leading-[1.55] text-[var(--ll-text-secondary)]">
                  {step.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Right: Faithful product preview frame */}
      <div
        role="tabpanel"
        id={`workflow-panel-${activeStep.id}`}
        aria-labelledby={`workflow-tab-${activeStep.id}`}
        className="overflow-hidden rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] lg:col-span-7"
      >
        <div className="flex items-center justify-between border-b border-[var(--ll-border)] bg-[var(--ll-canvas)] px-5 py-3 text-[12px] text-[var(--ll-text-secondary)]">
          <span className="font-mono text-[11.5px]">
            Langkah {activeStep.number} / 04
          </span>
          <span className="truncate">{activeStep.previewLabel}</span>
        </div>

        <div className="p-6">
          {activeStep.id === "understand" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ll-border)] pb-4">
                <div>
                  <p className="text-[12px] text-[var(--ll-text-secondary)]">
                    #37 · Logika Bisnis Backend · Mudah · ~15 menit
                  </p>
                  <h3 className="mt-1 text-[20px] font-semibold tracking-tight text-[var(--ll-text)]">
                    Discount Engine
                  </h3>
                </div>
                <code className="rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] px-2.5 py-1 font-mono text-[12px] text-[var(--ll-text)]">
                  calculateTotal(subtotal, shippingFee)
                </code>
              </div>

              <div className="space-y-2 text-[13.5px] leading-[1.6] text-[var(--ll-text)]">
                <p>
                  Kembalikan objek{" "}
                  <code className="rounded bg-[var(--ll-muted)] px-1.5 py-0.5 font-mono text-[12.5px]">
                    {"{ discount, shipping, total }"}
                  </code>{" "}
                  dalam bilangan bulat rupiah:
                </p>
                <ul className="list-disc space-y-1 pl-5 text-[var(--ll-text-secondary)]">
                  <li>
                    Diskon tidak kumulatif: subtotal ≥ 500.000 mendapat 20%, ≥
                    100.000 mendapat 10% (dibulatkan ke bawah).
                  </li>
                  <li>
                    Gratis ongkir jika subtotal sebelum diskon ≥ 300.000.
                  </li>
                </ul>
              </div>

              <div className="grid grid-cols-1 gap-3 border-t border-[var(--ll-border)] pt-4 font-mono text-[12px] sm:grid-cols-2">
                <div className="rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] p-3">
                  <p className="text-[11px] text-[var(--ll-text-secondary)]">
                    Contoh publik 1
                  </p>
                  <p className="mt-1 text-[var(--ll-text)]">
                    (150000, 20000) → total: 155000
                  </p>
                </div>
                <div className="rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] p-3">
                  <p className="text-[11px] text-[var(--ll-text-secondary)]">
                    Contoh publik 2
                  </p>
                  <p className="mt-1 text-[var(--ll-text)]">
                    (500000, 20000) → total: 400000
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeStep.id === "write" && (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-[8px] border border-[var(--ll-editor-border)] bg-[var(--ll-editor-canvas)] text-[var(--ll-editor-text)]">
                <div className="flex items-center justify-between border-b border-[var(--ll-editor-border)] bg-[var(--ll-editor-surface)] px-4 py-2 text-[11.5px]">
                  <span className="inline-flex items-center gap-2 font-mono">
                    <IconCode2 size={13} />
                    <span>solution.js</span>
                  </span>
                  <span className="text-[var(--ll-editor-secondary)]">
                    Autosave aktif · deteksi konflik revisi
                  </span>
                </div>
                <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-[1.65]">
                  {`function calculateTotal(subtotal, shippingFee) {
  let discount = 0;
  if (subtotal >= 500000) discount = Math.floor((subtotal * 20) / 100);
  else if (subtotal >= 100000) discount = Math.floor((subtotal * 10) / 100);

  const shipping = subtotal >= 300000 ? 0 : shippingFee;
  return { discount, shipping, total: subtotal - discount + shipping };
}`}
                </pre>
              </div>

              <div className="rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] p-4">
                <p className="text-[12px] font-medium text-[var(--ll-text)]">
                  Tangga hint bertahap (dibuka berurutan hanya jika perlu)
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {[
                    "Level 1 · Klarifikasi masalah",
                    "Level 2 · Teknik & pola",
                    "Level 3 · Langkah pseudocode",
                  ].map((label) => (
                    <div
                      key={label}
                      className="flex items-center gap-2 rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-3 py-2 text-[12px] text-[var(--ll-text-secondary)]"
                    >
                      <IconLock size={12} />
                      <span className="truncate">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeStep.id === "validate" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] p-4">
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--ll-text)]">
                    <IconTerminal size={15} />
                    <span>Run code (eksplorasi)</span>
                  </div>
                  <p className="mt-2 text-[13px] leading-[1.55] text-[var(--ll-text-secondary)]">
                    Menjalankan kode terhadap contoh publik atau input JSON
                    kustom untuk memeriksa logika cepat. Tidak mengubah status
                    selesai.
                  </p>
                  <p className="mt-3 font-mono text-[11.5px] text-[var(--ll-text-secondary)]">
                    Output aktual &amp; pembanding tampil per kasus publik.
                  </p>
                </div>

                <div className="rounded-[8px] border border-[var(--ll-outline)] bg-[var(--ll-surface)] p-4">
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--ll-text)]">
                    <IconFileText size={15} />
                    <span>Submit (penilaian penuh)</span>
                  </div>
                  <p className="mt-2 text-[13px] leading-[1.55] text-[var(--ll-text-secondary)]">
                    Menilai solusi di sisi server terhadap seluruh kasus publik
                    dan kasus batas tersembunyi secara deterministik.
                  </p>
                  <p className="mt-3 font-mono text-[11.5px] text-[var(--ll-text-secondary)]">
                    Detail kasus tersembunyi tidak pernah dikirim ke browser.
                  </p>
                </div>
              </div>

              <div className="rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-editor-canvas)] p-4 font-mono text-[12px] text-[var(--ll-editor-secondary)]">
                <p className="text-[var(--ll-editor-text)]">
                  Cakupan pengujian deterministik:
                </p>
                <p className="mt-1.5">
                  Kasus normal · nilai nol &amp; negatif · batas tier tepat ·
                  duplikat · array kosong
                </p>
                <p className="mt-2 text-[11px] text-[var(--ll-editor-warning)]">
                  Gangguan layanan eksekusi dilaporkan jujur dan tidak pernah
                  dicatat sebagai jawaban salah.
                </p>
              </div>
            </div>
          )}

          {activeStep.id === "review" && (
            <div className="space-y-4">
              <div className="rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] p-4">
                <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--ll-text)]">
                  <IconRotateCcw size={15} />
                  <span>Interval pengulangan otomatis</span>
                </div>
                <div className="mt-3 grid grid-cols-5 gap-2 text-center font-mono">
                  {[
                    { day: "1h", note: "Gagal / hint" },
                    { day: "3h", note: "Lolos mandiri" },
                    { day: "7h", note: "Review 1" },
                    { day: "14h", note: "Review 2" },
                    { day: "30h", note: "Retensi" },
                  ].map((slot) => (
                    <div
                      key={slot.day}
                      className="rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-2 py-2.5"
                    >
                      <p className="text-[14px] font-semibold text-[var(--ll-text)]">
                        {slot.day}
                      </p>
                      <p className="mt-1 font-sans text-[10.5px] text-[var(--ll-text-secondary)]">
                        {slot.note}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-4 text-[13px]">
                <p className="font-medium text-[var(--ll-text)]">
                  Progres berbasis bukti nyata
                </p>
                <p className="mt-1 leading-[1.55] text-[var(--ll-text-secondary)]">
                  Halaman Progres memisahkan soal yang selesai mandiri, selesai
                  dengan bantuan hint/editorial, percobaan berjalan, dan jumlah
                  review jatuh tempo yang berhasil diselesaikan ulang.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
