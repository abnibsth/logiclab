import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { appPath } from "@/lib/config";

export function Footer() {
  return (
    <footer className="border-t border-[var(--ll-border)] bg-[var(--ll-canvas)]">
      <div className="mx-auto max-w-[1360px] px-6 py-12 lg:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="/"
              aria-label="LogicLab — Beranda"
              className="inline-flex items-center rounded-[6px]"
            >
              <BrandLogo size={28} />
            </Link>
            <p className="mt-3 max-w-[40ch] text-[13.5px] leading-[1.6] text-[var(--ll-text-secondary)]">
              Ruang latihan pemrograman dan persiapan technical interview
              berbasis bukti untuk fresh graduate dan junior software engineer
              Indonesia.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <p className="text-[12px] font-semibold text-[var(--ll-text)]">
                Jelajahi
              </p>
              <ul className="mt-3 space-y-2.5 text-[13px] text-[var(--ll-text-secondary)]">
                <li>
                  <Link href="/" className="hover:text-[var(--ll-text)]">
                    Beranda
                  </Link>
                </li>
                <li>
                  <Link
                    href="/challenges"
                    className="hover:text-[var(--ll-text)]"
                  >
                    Daftar latihan (40)
                  </Link>
                </li>
                <li>
                  <Link
                    href="/curriculum"
                    className="hover:text-[var(--ll-text)]"
                  >
                    Kurikulum 90 hari
                  </Link>
                </li>
                <li>
                  <Link
                    href="/interview"
                    className="hover:text-[var(--ll-text)]"
                  >
                    Persiapan interview
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[12px] font-semibold text-[var(--ll-text)]">
                Sumber belajar
              </p>
              <ul className="mt-3 space-y-2.5 text-[13px] text-[var(--ll-text-secondary)]">
                <li>
                  <Link href="/guides" className="hover:text-[var(--ll-text)]">
                    Panduan interview
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-[var(--ll-text)]">
                    Tentang LogicLab
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="hover:text-[var(--ll-text)]">
                    Pertanyaan umum (FAQ)
                  </Link>
                </li>
                <li>
                  <Link
                    href="/challenges/discount-engine"
                    className="hover:text-[var(--ll-text)]"
                  >
                    Contoh soal backend
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[12px] font-semibold text-[var(--ll-text)]">
                Aplikasi
              </p>
              <ul className="mt-3 space-y-2.5 text-[13px] text-[var(--ll-text-secondary)]">
                <li>
                  <a
                    href={appPath("/register")}
                    className="hover:text-[var(--ll-text)]"
                  >
                    Mulai latihan gratis
                  </a>
                </li>
                <li>
                  <a
                    href={appPath("/login")}
                    className="hover:text-[var(--ll-text)]"
                  >
                    Masuk ke akun
                  </a>
                </li>
                <li>
                  <a
                    href={appPath("/app/challenges")}
                    className="hover:text-[var(--ll-text)]"
                  >
                    Workspace latihan
                  </a>
                </li>
                <li>
                  <a
                    href={appPath("/app/assessments")}
                    className="hover:text-[var(--ll-text)]"
                  >
                    Simulasi Foundation
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--ll-border)] pt-6 text-[12px] text-[var(--ll-text-secondary)]">
          <span>LogicLab · Think first. Code better.</span>
          <span>
            Kode latihan bersifat privat secara default. Tidak ada klaim jaminan
            kelulusan rekrutmen perusahaan tertentu.
          </span>
        </div>
      </div>
    </footer>
  );
}
