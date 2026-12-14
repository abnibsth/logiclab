import { Link, router, usePage } from '@inertiajs/react';
import { type ReactNode, useState } from 'react';

import type { SharedProps } from '@/types/logiclab';

interface AppShellProps {
    title?: string;
    children: ReactNode;
    fullBleed?: boolean;
}

const NAV_ITEMS = [
    { href: '/app', label: 'Hari ini', key: 'today' },
    { href: '/app/challenges', label: 'Daftar soal', key: 'challenges' },
    { href: '/app/roadmap', label: 'Roadmap', key: 'roadmap' },
    { href: '/app/assessments', label: 'Simulasi', key: 'assessments' },
    { href: '/app/review', label: 'Review', key: 'review' },
    { href: '/app/progress', label: 'Progres', key: 'progress' },
];

export function AppShell({ title, children, fullBleed = false }: AppShellProps) {
    const page = usePage<SharedProps>();
    const { authUser, status, runnerConfigured } = page.props;
    const currentUrl = page.url;
    const [collapsed, setCollapsed] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    function isActive(href: string) {
        if (href === '/app') {
            return currentUrl === '/app';
        }
        return currentUrl.startsWith(href);
    }

    function handleLogout() {
        router.post('/logout');
    }

    return (
        <div className="flex min-h-screen bg-[var(--ll-canvas)] text-[var(--ll-text)]">
            {/* Desktop sidebar */}
            <aside
                className={`hidden shrink-0 flex-col border-r border-[var(--ll-border)] bg-[var(--ll-surface)] transition-[width] duration-150 md:flex ${
                    collapsed ? 'w-16' : 'w-56'
                }`}
            >
                <div className="flex h-14 items-center justify-between border-b border-[var(--ll-border)] px-4">
                    <Link
                        href="/app"
                        className="truncate text-[15px] font-semibold tracking-tight text-[var(--ll-text)]"
                    >
                        {collapsed ? 'LL' : 'LogicLab'}
                    </Link>
                    <button
                        type="button"
                        onClick={() => setCollapsed((v) => !v)}
                        aria-label={collapsed ? 'Perluas navigasi' : 'Ciutkan navigasi'}
                        title={collapsed ? 'Perluas navigasi' : 'Ciutkan navigasi'}
                        className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ll-text-secondary)] hover:bg-[var(--ll-muted)] hover:text-[var(--ll-text)]"
                    >
                        <SidebarToggleIcon collapsed={collapsed} />
                    </button>
                </div>

                <nav className="flex-1 space-y-1 p-2" aria-label="Navigasi utama">
                    {NAV_ITEMS.map((item) => {
                        const active = isActive(item.href);
                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                title={collapsed ? item.label : undefined}
                                className={`flex items-center gap-3 rounded-md px-3 py-2 text-[14px] transition-colors duration-150 ${
                                    active
                                        ? 'bg-[var(--ll-muted)] font-medium text-[var(--ll-text)]'
                                        : 'text-[var(--ll-text-secondary)] hover:bg-[var(--ll-muted)]/60 hover:text-[var(--ll-text)]'
                                }`}
                            >
                                <NavIcon kind={item.key} />
                                {!collapsed && <span className="truncate">{item.label}</span>}
                            </Link>
                        );
                    })}

                    {authUser?.role === 'admin' && (
                        <div className="mt-4 space-y-1 border-t border-[var(--ll-border)] pt-3">
                            <Link
                                href="/admin/challenges"
                                title={collapsed ? 'Admin soal' : undefined}
                                className={`flex items-center gap-3 rounded-md px-3 py-2 text-[14px] transition-colors duration-150 ${
                                    currentUrl.startsWith('/admin/challenges')
                                        ? 'bg-[var(--ll-muted)] font-medium text-[var(--ll-text)]'
                                        : 'text-[var(--ll-text-secondary)] hover:bg-[var(--ll-muted)]/60 hover:text-[var(--ll-text)]'
                                }`}
                            >
                                <NavIcon kind="admin" />
                                {!collapsed && <span className="truncate">Admin soal</span>}
                            </Link>
                            <Link
                                href="/admin/executions"
                                title={collapsed ? 'Admin eksekusi' : undefined}
                                className={`flex items-center gap-3 rounded-md px-3 py-2 text-[14px] transition-colors duration-150 ${
                                    currentUrl.startsWith('/admin/executions')
                                        ? 'bg-[var(--ll-muted)] font-medium text-[var(--ll-text)]'
                                        : 'text-[var(--ll-text-secondary)] hover:bg-[var(--ll-muted)]/60 hover:text-[var(--ll-text)]'
                                }`}
                            >
                                <NavIcon kind="executions" />
                                {!collapsed && <span className="truncate">Antrean runner</span>}
                            </Link>
                        </div>
                    )}
                </nav>

                <div className="border-t border-[var(--ll-border)] p-2">
                    <Link
                        href="/app/settings"
                        title={collapsed ? 'Pengaturan' : undefined}
                        className={`flex items-center gap-3 rounded-md px-3 py-2 text-[13px] transition-colors duration-150 ${
                            isActive('/app/settings')
                                ? 'bg-[var(--ll-muted)] font-medium text-[var(--ll-text)]'
                                : 'text-[var(--ll-text-secondary)] hover:bg-[var(--ll-muted)]/60 hover:text-[var(--ll-text)]'
                        }`}
                    >
                        <NavIcon kind="settings" />
                        {!collapsed && <span className="truncate">{authUser?.name ?? 'Pengaturan'}</span>}
                    </Link>
                    {!collapsed && (
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="mt-1 flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-[13px] text-[var(--ll-text-secondary)] hover:bg-[var(--ll-muted)]/60 hover:text-[var(--ll-text)]"
                        >
                            <NavIcon kind="logout" />
                            <span>Keluar</span>
                        </button>
                    )}
                </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                {/* Mobile / compact topbar */}
                <header className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 md:px-6">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((v) => !v)}
                            aria-label="Buka menu navigasi"
                            className="flex h-9 w-9 items-center justify-center rounded-md border border-[var(--ll-border)] text-[var(--ll-text)] md:hidden"
                        >
                            <MenuIcon />
                        </button>
                        <span className="text-[14px] font-medium text-[var(--ll-text)]">{title ?? 'LogicLab'}</span>
                    </div>

                    <div className="flex items-center gap-4 text-[12px] text-[var(--ll-text-secondary)]">
                        {!runnerConfigured && (
                            <span
                                className="hidden items-center gap-1.5 text-[var(--ll-warning)] sm:inline-flex"
                                title="Atur JUDGE0_URL di .env untuk mengaktifkan eksekusi kode terisolasi"
                            >
                                <span className="h-1.5 w-1.5 rounded-full bg-[var(--ll-warning)]" />
                                Runner belum terhubung
                            </span>
                        )}
                        <Link
                            href="/app/challenges"
                            className="rounded-md bg-[var(--ll-primary)] px-3 py-1.5 text-[13px] font-medium text-[var(--ll-primary-fg)] hover:bg-black"
                        >
                            Latihan
                        </Link>
                    </div>
                </header>

                {mobileMenuOpen && (
                    <nav
                        aria-label="Navigasi seluler"
                        className="border-b border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 py-3 md:hidden"
                    >
                        <div className="flex flex-col gap-1">
                            {NAV_ITEMS.map((item) => (
                                <Link
                                    key={item.key}
                                    href={item.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={`rounded-md px-3 py-2 text-[14px] ${
                                        isActive(item.href)
                                            ? 'bg-[var(--ll-muted)] font-medium text-[var(--ll-text)]'
                                            : 'text-[var(--ll-text-secondary)]'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            ))}
                            {authUser?.role === 'admin' && (
                                <>
                                    <Link
                                        href="/admin/challenges"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-md px-3 py-2 text-[14px] text-[var(--ll-text-secondary)]"
                                    >
                                        Admin soal
                                    </Link>
                                    <Link
                                        href="/admin/executions"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-md px-3 py-2 text-[14px] text-[var(--ll-text-secondary)]"
                                    >
                                        Antrean runner
                                    </Link>
                                </>
                            )}
                            <Link
                                href="/app/settings"
                                onClick={() => setMobileMenuOpen(false)}
                                className="rounded-md px-3 py-2 text-[14px] text-[var(--ll-text-secondary)]"
                            >
                                Pengaturan
                            </Link>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="rounded-md px-3 py-2 text-left text-[14px] text-[var(--ll-error)]"
                            >
                                Keluar
                            </button>
                        </div>
                    </nav>
                )}

                {status && (
                    <div
                        role="status"
                        className="border-b border-[var(--ll-border)] bg-[var(--ll-muted)] px-6 py-2.5 text-[13px] text-[var(--ll-text)]"
                    >
                        {status}
                    </div>
                )}

                <main className={fullBleed ? 'flex-1' : 'mx-auto w-full max-w-5xl flex-1 px-4 py-6 md:px-8 md:py-8'}>
                    {children}
                </main>
            </div>
        </div>
    );
}

function SidebarToggleIcon({ collapsed }: { collapsed: boolean }) {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <rect x="2" y="2.5" width="12" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.25" />
            <path d={collapsed ? 'M6.5 2.5V13.5' : 'M5.5 2.5V13.5'} stroke="currentColor" strokeWidth="1.25" />
        </svg>
    );
}

function MenuIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M3 5H15M3 9H15M3 13H15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    );
}

function NavIcon({ kind }: { kind: string }) {
    switch (kind) {
        case 'today':
            return (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
                    <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.25" />
                    <path d="M8 5V8.25L10 9.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
                </svg>
            );
        case 'challenges':
            return (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
                    <path
                        d="M5.5 4.5L2.5 8L5.5 11.5M10.5 4.5L13.5 8L10.5 11.5"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            );
        case 'roadmap':
            return (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
                    <path
                        d="M4 3.5V12.5M4 5.5H12M4 10.5H10"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                    />
                </svg>
            );
        case 'review':
            return (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
                    <path
                        d="M12.5 6.5A4.75 4.75 0 1 0 13 9.5M12.5 3.5V6.5H9.5"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            );
        case 'progress':
            return (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
                    <path
                        d="M3 12.5V8.5M8 12.5V5.5M13 12.5V3.5"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                    />
                </svg>
            );
        case 'assessments':
            return (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
                    <path
                        d="M6 2.5H10M8 2.5V4.5M8 8.5L10 6.5"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                    />
                    <circle cx="8" cy="9" r="4.5" stroke="currentColor" strokeWidth="1.25" />
                </svg>
            );
        case 'executions':
            return (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
                    <path
                        d="M2.5 4.5H13.5M2.5 8H10.5M2.5 11.5H7.5"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                    />
                </svg>
            );
        case 'admin':
            return (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
                    <rect x="2.5" y="2.5" width="11" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.25" />
                    <path d="M5.5 6H10.5M5.5 9.5H8.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
                </svg>
            );
        case 'settings':
            return (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
                    <circle cx="8" cy="8" r="2.25" stroke="currentColor" strokeWidth="1.25" />
                    <path
                        d="M8 2.5V4M8 12V13.5M2.5 8H4M12 8H13.5"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                    />
                </svg>
            );
        default:
            return (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
                    <path
                        d="M6 3.5H3.5V12.5H6M10 5.5L12.5 8L10 10.5M12.5 8H6"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            );
    }
}
