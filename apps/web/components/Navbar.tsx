"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { IconArrowRight, IconMenu, IconX } from "@/components/Icons";
import { appPath } from "@/lib/config";

interface NavItem {
  href: string;
  label: string;
  matchPrefix?: string;
}

const NAV_LINKS: NavItem[] = [
  { href: "/", label: "Beranda" },
  { href: "/challenges", label: "Latihan", matchPrefix: "/challenges" },
  { href: "/curriculum", label: "Kurikulum", matchPrefix: "/curriculum" },
  { href: "/interview", label: "Interview", matchPrefix: "/interview" },
  { href: "/about", label: "Tentang", matchPrefix: "/about" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  function isActive(item: NavItem): boolean {
    if (item.href === "/") {
      return pathname === "/";
    }
    if (item.matchPrefix) {
      return (
        pathname === item.matchPrefix ||
        pathname.startsWith(`${item.matchPrefix}/`)
      );
    }
    return pathname === item.href;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--ll-border)] bg-[var(--ll-canvas)]">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-6 lg:px-10">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          aria-label="LogicLab — Beranda"
          className="inline-flex items-center rounded-[6px] py-1"
        >
          <BrandLogo size={28} />
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_LINKS.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex h-9 items-center rounded-[6px] px-3 text-[14px] transition-colors duration-150 ${
                  active
                    ? "bg-[var(--ll-muted)] font-medium text-[var(--ll-text)]"
                    : "text-[var(--ll-text-secondary)] hover:bg-[var(--ll-muted)]/60 hover:text-[var(--ll-text)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <a
            href={appPath("/login")}
            className="inline-flex h-9 items-center rounded-[6px] px-3 text-[13.5px] font-medium text-[var(--ll-text-secondary)] transition-colors duration-150 hover:bg-[var(--ll-muted)] hover:text-[var(--ll-text)]"
          >
            Masuk
          </a>
          <a
            href={appPath("/register")}
            className="inline-flex h-9 items-center gap-1.5 rounded-[6px] bg-[var(--ll-primary)] px-4 text-[13.5px] font-medium text-[var(--ll-primary-fg)] transition-colors duration-150 hover:bg-black"
          >
            <span>Mulai latihan</span>
            <IconArrowRight size={14} />
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-surface)] text-[var(--ll-text)] md:hidden"
        >
          {mobileOpen ? <IconX size={18} /> : <IconMenu size={18} />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Navigasi seluler"
          className="border-t border-[var(--ll-border)] bg-[var(--ll-surface)] px-6 py-4 md:hidden"
        >
          <ul className="space-y-1">
            {NAV_LINKS.map((item) => {
              const active = isActive(item);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-11 items-center rounded-[6px] px-3 text-[15px] transition-colors duration-150 ${
                      active
                        ? "bg-[var(--ll-muted)] font-semibold text-[var(--ll-text)]"
                        : "font-medium text-[var(--ll-text-secondary)] hover:bg-[var(--ll-muted)]/60 hover:text-[var(--ll-text)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 border-t border-[var(--ll-border)] pt-3 text-[13px] text-[var(--ll-text-secondary)]">
            <Link
              href="/guides"
              onClick={() => setMobileOpen(false)}
              className="py-1 hover:text-[var(--ll-text)]"
            >
              Panduan Interview
            </Link>
            <Link
              href="/faq"
              onClick={() => setMobileOpen(false)}
              className="py-1 hover:text-[var(--ll-text)]"
            >
              FAQ
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[var(--ll-border)] pt-4">
            <a
              href={appPath("/login")}
              onClick={() => setMobileOpen(false)}
              className="inline-flex min-h-11 items-center justify-center rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 text-[14px] font-medium text-[var(--ll-text)] hover:bg-[var(--ll-muted)]"
            >
              Masuk
            </a>
            <a
              href={appPath("/register")}
              onClick={() => setMobileOpen(false)}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[6px] bg-[var(--ll-primary)] px-4 text-[14px] font-medium text-[var(--ll-primary-fg)] hover:bg-black"
            >
              <span>Mulai latihan</span>
              <IconArrowRight size={14} />
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
