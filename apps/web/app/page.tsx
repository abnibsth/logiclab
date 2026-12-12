const APP_URL = (
  process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:8005"
).replace(/\/+$/, "");

const CURRICULUM_ROWS = [
  {
    number: "01",
    days: "Hari 1–15",
    topic: "Fondasi Logika & Fungsi",
    outcome:
      "Percabangan, loop, batas integer, dan kontrak fungsi murni tanpa ketergantungan console.",
  },
  {
    number: "02",
    days: "Hari 16–35",
    topic: "String, Array & Hash Map",
    outcome:
      "Frekuensi karakter, pencarian pasangan O(n), dua pointer, dan pencegahan kesalahan indeks.",
  },
  {
    number: "03",
    days: "Hari 36–55",
    topic: "Struktur Data & Pencarian",
    outcome:
      "Stack, queue, binary search, pengurutan tanpa built-in sort, serta penalaran kompleksitas.",
  },
  {
    number: "04",
    days: "Hari 56–75",
    topic: "Logika Bisnis Backend & Debugging",
    outcome:
      "Kalkulasi rupiah integer, aturan diskon/stok, perbaikan bug nyata, dan kasus batas produksi.",
  },
  {
    number: "05",
    days: "Hari 76–90",
    topic: "Review & Simulasi Terukur",
    outcome:
      "Pengulangan terjadwal (1/3/7/14/30 hari) dan latihan di bawah batas waktu berbasis server.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[var(--ll-canvas)] text-[var(--ll-text)]">
      {/* Minimal Header */}
      <header className="mx-auto flex h-16 max-w-[1320px] items-center justify-between px-6 md:px-12">
        <a
          href="#"
          className="text-[16px] font-semibold tracking-tight text-[var(--ll-text)]"
        >
          LogicLab
        </a>

        <nav
          aria-label="Navigasi halaman"
          className="hidden items-center gap-8 text-[14px] text-[var(--ll-text-secondary)] md:flex"
        >
          <a href="#cara-kerja" className="hover:text-[var(--ll-text)]">
            Cara kerja
          </a>
          <a href="#kurikulum" className="hover:text-[var(--ll-text)]">
            Kurikulum
          </a>
          <a href="#contoh-soal" className="hover:text-[var(--ll-text)]">
            Contoh soal
          </a>
        </nav>

        <div className="flex items-center gap-4 text-[14px]">
          <a
            href={`${APP_URL}/login`}
            className="text-[var(--ll-text-secondary)] hover:text-[var(--ll-text)]"
          >
            Masuk
          </a>
          <a
            href={`${APP_URL}/register`}
            className="rounded-[6px] bg-[var(--ll-primary)] px-4 py-2 font-medium text-[var(--ll-primary-fg)] transition-colors duration-150 hover:bg-black"
          >
            Mulai latihan
          </a>
        </div>
      </header>

      <main>
        {/* Editorial Hero */}
        <section className="mx-auto max-w-[1320px] px-6 pt-6 pb-20 md:px-12 md:pb-28">
          <div className="relative overflow-hidden rounded-[22px] bg-[var(--ll-editor-canvas)] px-7 py-14 text-[var(--ll-editor-text)] md:px-14 md:py-20">
            {/* Subtle architectural grid lines (monochrome, flat, no gradients) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "linear-gradient(to right, #383838 1px, transparent 1px), linear-gradient(to bottom, #383838 1px, transparent 1px)",
                backgroundSize: "64px 64px",
              }}
            />

            <div className="relative grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <p className="font-mono text-[12px] tracking-wide text-[var(--ll-editor-secondary)]">
                  THINK FIRST. CODE BETTER.
                </p>
                <h1 className="mt-5 text-[clamp(40px,5.3vw,76px)] leading-[1.04] font-medium tracking-[-0.025em] text-[var(--ll-editor-text)]">
                  Belajar berpikir, bukan menghafal kode.
                </h1>
                <p className="mt-6 max-w-xl text-[16px] leading-[1.55] text-[var(--ll-editor-secondary)]">
                  Ruang latihan pemrograman dan persiapan technical interview.
                  Kerjakan soal secara mandiri, uji dengan test case
                  deterministik, dan ulangi pola yang masih lemah dengan jadwal
                  terukur.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-6">
                  <a
                    href={`${APP_URL}/register`}
                    className="rounded-[6px] bg-[var(--ll-editor-text)] px-5 py-3 text-[14px] font-medium text-[var(--ll-text)] transition-colors duration-150 hover:bg-white"
                  >
                    Mulai latihan
                  </a>
                  <a
                    href="#contoh-soal"
                    className="text-[14px] text-[var(--ll-editor-text)] underline underline-offset-4 hover:text-[var(--ll-editor-secondary)]"
                  >
                    Lihat contoh soal →
                  </a>
                </div>
              </div>

              <div className="border-t border-[var(--ll-editor-border)] pt-6 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                <p className="text-[12px] text-[var(--ll-editor-secondary)]">
                  Alur latihan harian
                </p>
                <ol className="mt-3 space-y-2 font-mono text-[13px] text-[var(--ll-editor-text)]">
                  <li>01. Pilih soal sesuai jalur</li>
                  <li>02. Rumuskan pendekatan & batas</li>
                  <li>03. Run publik, lalu Submit hidden</li>
                  <li>04. Catat kesalahan & jadwalkan review</li>
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* Editorial Split */}
        <section
          id="cara-kerja"
          className="mx-auto max-w-[1320px] border-t border-[var(--ll-border)] px-6 py-20 md:px-12 md:py-24"
        >
          <div className="max-w-2xl">
            <p className="font-mono text-[12px] text-[var(--ll-text-secondary)]">
              CARA KERJA
            </p>
            <h2 className="mt-3 text-[32px] leading-[1.12] font-medium tracking-[-0.02em] md:text-[44px]">
              Dari logika dasar sampai technical interview.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Larger left preview */}
            <div className="rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-6 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-[var(--ll-border)] pb-3 text-[12px] text-[var(--ll-text-secondary)]">
                <span>Pratinjau workspace — contoh statis</span>
                <span className="font-mono">solution.js</span>
              </div>
              <pre className="mt-4 overflow-x-auto rounded-[8px] bg-[var(--ll-editor-canvas)] p-4 font-mono text-[13px] leading-[1.6] text-[var(--ll-editor-text)]">
{`function calculateTotal(subtotal, shippingFee) {
  let discount = 0;
  if (subtotal >= 500000) discount = Math.floor((subtotal * 20) / 100);
  else if (subtotal >= 100000) discount = Math.floor((subtotal * 10) / 100);

  const shipping = subtotal >= 300000 ? 0 : shippingFee;
  return { discount, shipping, total: subtotal - discount + shipping };
}`}
              </pre>
              <p className="mt-4 text-[14px] leading-[1.55] text-[var(--ll-text-secondary)]">
                Selain soal algoritma klasik, LogicLab menyertakan kasus logika
                bisnis backend dan debugging kode yang sering muncul di tes
                teknis.
              </p>
            </div>

            {/* Two smaller right panels */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              <div className="flex-1 rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-6">
                <p className="text-[12px] text-[var(--ll-text-secondary)]">
                  Penilaian deterministik
                </p>
                <h3 className="mt-1.5 text-[18px] font-semibold">
                  Test case berversi, bukan opini AI
                </h3>
                <p className="mt-2 text-[14px] leading-[1.55] text-[var(--ll-text-secondary)]">
                  Tombol Run menguji kasus publik dan input kustom. Tombol
                  Submit menilai solusi terhadap seluruh hidden test case di
                  sisi server tanpa membocorkan fixture tersembunyi.
                </p>
              </div>

              <div className="flex-1 rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-muted)] p-6">
                <p className="text-[12px] text-[var(--ll-text-secondary)]">
                  Retensi jangka panjang
                </p>
                <h3 className="mt-1.5 text-[18px] font-semibold">
                  Pengulangan otomatis 1 · 3 · 7 · 14 · 30 hari
                </h3>
                <p className="mt-2 text-[14px] leading-[1.55] text-[var(--ll-text-secondary)]">
                  Soal yang selesai dengan hint atau sempat gagal dijadwalkan
                  ulang besok. Soal yang selesai mandiri naik intervalnya agar
                  kamu benar-benar bisa mengerjakannya lagi tanpa contekan.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Three unequal-width feature panels */}
        <section className="mx-auto max-w-[1320px] border-t border-[var(--ll-border)] px-6 py-20 md:px-12">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-6 lg:col-span-3">
              <p className="font-mono text-[12px] text-[var(--ll-text-secondary)]">
                01 / PRACTICE
              </p>
              <h3 className="mt-2 text-[20px] font-semibold">
                Hint bertahap 3 level
              </h3>
              <p className="mt-2 text-[14px] leading-[1.55] text-[var(--ll-text-secondary)]">
                Buka klarifikasi, teknik, lalu pseudocode secara berurutan jika
                buntu. Editorial hanya terbuka setelah selesai atau kamu memilih
                membukanya secara sadar.
              </p>
            </div>

            <div className="rounded-[10px] bg-[var(--ll-editor-canvas)] p-6 text-[var(--ll-editor-text)] lg:col-span-6">
              <p className="font-mono text-[12px] text-[var(--ll-editor-secondary)]">
                02 / ISOLATED EXECUTION
              </p>
              <h3 className="mt-2 text-[20px] font-semibold">
                Draft tersimpan otomatis, hasil jujur
              </h3>
              <p className="mt-2 text-[14px] leading-[1.55] text-[var(--ll-editor-secondary)]">
                Kode tersimpan otomatis dengan deteksi konflik revisi antar-tab.
                Jika layanan runner sedang tidak tersedia, sistem melaporkannya
                secara eksplisit tanpa menyalahkan kode kamu.
              </p>
              <div className="mt-5 flex flex-wrap gap-6 border-t border-[var(--ll-editor-border)] pt-4 font-mono text-[12px] text-[var(--ll-editor-secondary)]">
                <span>Batas CPU: 2s / kasus</span>
                <span>Memori: 256 MiB</span>
                <span>Tanpa akses jaringan</span>
              </div>
            </div>

            <div className="rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-6 lg:col-span-3">
              <p className="font-mono text-[12px] text-[var(--ll-text-secondary)]">
                03 / EVIDENCE
              </p>
              <h3 className="mt-2 text-[20px] font-semibold">
                Progres tanpa angka palsu
              </h3>
              <p className="mt-2 text-[14px] leading-[1.55] text-[var(--ll-text-secondary)]">
                Bedakan antara soal yang selesai mandiri dan yang dibantu hint.
                Tidak ada skor kesiapan kerja yang dibuat-buat.
              </p>
            </div>
          </div>
        </section>

        {/* Curriculum typographic rows */}
        <section
          id="kurikulum"
          className="mx-auto max-w-[1320px] border-t border-[var(--ll-border)] px-6 py-20 md:px-12"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[12px] text-[var(--ll-text-secondary)]">
                KURIKULUM 90 HARI (SARAN JALUR)
              </p>
              <h2 className="mt-2 text-[32px] leading-[1.15] font-medium tracking-[-0.02em]">
                Urutan materi yang terstruktur.
              </h2>
            </div>
            <a
              href={`${APP_URL}/app/challenges`}
              className="text-[14px] font-medium underline underline-offset-4 hover:text-[var(--ll-text-secondary)]"
            >
              Buka daftar soal →
            </a>
          </div>

          <ol className="mt-10 divide-y divide-[var(--ll-border)] border-y border-[var(--ll-border)]">
            {CURRICULUM_ROWS.map((row) => (
              <li
                key={row.number}
                className="grid grid-cols-1 gap-3 py-5 md:grid-cols-12 md:items-baseline"
              >
                <span className="font-mono text-[13px] text-[var(--ll-text-secondary)] md:col-span-1">
                  {row.number}
                </span>
                <span className="font-mono text-[13px] text-[var(--ll-text-secondary)] md:col-span-2">
                  {row.days}
                </span>
                <h3 className="text-[16px] font-semibold md:col-span-3">
                  {row.topic}
                </h3>
                <p className="text-[14px] leading-[1.55] text-[var(--ll-text-secondary)] md:col-span-6">
                  {row.outcome}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Honest read-only FizzBuzz preview */}
        <section
          id="contoh-soal"
          className="mx-auto max-w-[1320px] border-t border-[var(--ll-border)] px-6 py-20 md:px-12"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-[12px] text-[var(--ll-text-secondary)]">
                CONTOH SOAL · PRATINJAU BACA-SAJA
              </p>
              <h2 className="mt-2 text-[28px] leading-[1.2] font-semibold tracking-tight">
                FizzBuzz
              </h2>
              <p className="mt-1 text-[13px] text-[var(--ll-text-secondary)]">
                Dasar · Estimasi 10 menit · JavaScript
              </p>
              <p className="mt-4 text-[14px] leading-[1.6] text-[var(--ll-text)]">
                Tulis fungsi{" "}
                <code className="rounded bg-[var(--ll-muted)] px-1.5 py-0.5 font-mono text-[13px]">
                  fizzBuzz(n)
                </code>{" "}
                yang mengembalikan array berisi{" "}
                <code className="font-mono">n</code> string untuk angka{" "}
                <code className="font-mono">1..n</code>: &ldquo;FizzBuzz&rdquo;
                jika habis dibagi 3 dan 5, &ldquo;Fizz&rdquo; jika hanya 3,
                &ldquo;Buzz&rdquo; jika hanya 5, selain itu angka desimalnya.
              </p>
              <p className="mt-3 text-[13px] text-[var(--ll-text-secondary)]">
                Batasan: 0 ≤ n ≤ 1000, bilangan bulat.
              </p>
              <a
                href={`${APP_URL}/register`}
                className="mt-6 inline-block rounded-[6px] bg-[var(--ll-primary)] px-5 py-2.5 text-[14px] font-medium text-[var(--ll-primary-fg)] hover:bg-black"
              >
                Kerjakan di workspace →
              </a>
            </div>

            <div className="space-y-4 lg:col-span-7">
              <div className="rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-5">
                <p className="text-[12px] font-medium text-[var(--ll-text-secondary)]">
                  Contoh input & output publik
                </p>
                <div className="mt-3 space-y-2.5 font-mono text-[13px]">
                  <div className="rounded bg-[var(--ll-canvas)] p-3">
                    <p>Input: n = 5</p>
                    <p className="mt-1 text-[var(--ll-success)]">
                      Output: [&quot;1&quot;, &quot;2&quot;, &quot;Fizz&quot;,
                      &quot;4&quot;, &quot;Buzz&quot;]
                    </p>
                  </div>
                  <div className="rounded bg-[var(--ll-canvas)] p-3">
                    <p>Input: n = 0</p>
                    <p className="mt-1 text-[var(--ll-success)]">Output: []</p>
                  </div>
                </div>
              </div>

              <div className="rounded-[10px] bg-[var(--ll-editor-canvas)] p-5 font-mono text-[13px] text-[var(--ll-editor-text)]">
                <p className="text-[11px] text-[var(--ll-editor-secondary)]">
                  Starter code (pratinjau baca-saja)
                </p>
                <pre className="mt-2 overflow-x-auto leading-[1.6]">
{`function fizzBuzz(n) {
    // Tulis solusi kamu di ruang latihan setelah masuk
    return [];
}`}
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="mx-auto max-w-[1320px] border-t border-[var(--ll-border)] px-6 py-20 md:px-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h2 className="text-[28px] leading-[1.2] font-medium tracking-tight md:text-[36px]">
                Mulai dari satu soal hari ini.
              </h2>
              <p className="mt-2 text-[14px] text-[var(--ll-text-secondary)]">
                MVP privat gratis untuk persiapan technical interview 2027.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <a
                href={`${APP_URL}/login`}
                className="rounded-[6px] border border-[var(--ll-outline)] px-5 py-2.5 text-[14px] font-medium hover:bg-[var(--ll-muted)]"
              >
                Masuk
              </a>
              <a
                href={`${APP_URL}/register`}
                className="rounded-[6px] bg-[var(--ll-primary)] px-5 py-2.5 text-[14px] font-medium text-[var(--ll-primary-fg)] hover:bg-black"
              >
                Buat akun
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--ll-border)]">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-6 py-8 text-[12px] text-[var(--ll-text-secondary)] md:px-12">
          <span>LogicLab · Think first. Code better.</span>
          <span>
            Kode latihan bersifat privat secara default. Tidak ada klaim jaminan
            lolos rekrutmen perusahaan tertentu.
          </span>
        </div>
      </footer>
    </div>
  );
}
