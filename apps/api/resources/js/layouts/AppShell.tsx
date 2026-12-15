import { Link, router, usePage } from '@inertiajs/react';
import { type ComponentType, type ReactNode, useState } from 'react';

import {
    IconActivity,
    IconBarChart3,
    IconCalendarCheck,
    IconCode2,
    IconLogOut,
    IconMenu,
    IconPanelLeftClose,
    IconPanelLeftOpen,
    IconRotateCcw,
    IconRoute,
    IconSettings,
    IconShieldCheck,
    IconTimer,
    IconX,
} from '@/components/Icons';
import type { SharedProps } from '@/types/logiclab';

interface AppShellProps {
    title?: string;
    children: ReactNode;
    fullBleed?: boolean;
}

interface NavItem {
    href: string;
    label: string;
    key: string;
    icon: ComponentType<{ size?: number; className?: string }>;
}

const PRIMARY_NAV_ITEMS: NavItem[] = [
    { href: '/app', label: 'Hari ini', key: 'today', icon: IconCalendarCheck },
    { href: '/app/challenges', label: 'Daftar soal', key: 'challenges', icon: IconCode2 },
    { href: '/app/roadmap', label: 'Roadmap', key: 'roadmap', icon: IconRoute },
    { href: '/app/assessments', label: 'Simulasi', key: 'assessments', icon: IconTimer },
    { href: '/app/review', label: 'Review', key: 'review', icon: IconRotateCcw },
    { href: '/app/progress', label: 'Progres', key: 'progress', icon: IconBarChart3 },
];

const ADMIN_NAV_ITEMS: NavItem[] = [
    { href: '/admin/challenges', label: 'Admin soal', key: 'admin-challenges', icon: IconShieldCheck },
    { href: '/admin/executions', label: 'Antrean runner', key: 'admin-executions', icon: IconActivity },
];

function getInitials(name: string | undefined): string {
    if (!name) {
        return 'LL';
    }
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }
    return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

export function AppShell({ title, children, fullBleed = false }: AppShellProps) {
    const page = usePage<SharedProps>();
    const { authUser, status, runnerConfigured } = page.props;
    const currentUrl = page.url.split('?')[0] ?? page.url;
    const [collapsed, setCollapsed] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    function isActive(href: string) {
        if (href === '/app') {
            return currentUrl === '/app';
        }
        return currentUrl === href || currentUrl.startsWith(`${href}/`);
    }

    function handleLogout() {
        setMobileMenuOpen(false);
        router.post('/logout');
    }

    const initials = getInitials(authUser?.name);

    return (
        <div className="flex min-h-screen bg-[var(--ll-canvas)] text-[var(--ll-text)]">
            {/* Desktop sidebar */}
            <aside
                className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-[var(--ll-border)] bg-[var(--ll-surface)] transition-[width] duration-150 md:flex ${
                    collapsed ? 'w-16' : 'w-60'
                }`}
            >
                <div className="flex h-14 items-center justify-between border-b border-[var(--ll-border)] px-3.5">
                    <Link
                        href="/app"
                        className="flex min-w-0 items-center gap-2.5 rounded-[6px] py-1 text-[14px] font-semibold tracking-tight text-[var(--ll-text)]"
                    >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] bg-[var(--ll-primary)] font-mono text-[11px] font-medium tracking-tighter text-[var(--ll-primary-fg)]">
                            LL
                        </span>
                        {!collapsed && <span className="truncate">LogicLab</span>}
                    </Link>
                    {!collapsed && (
                        <button
                            type="button"
                            onClick={() => setCollapsed(true)}
                            aria-label="Ciutkan navigasi"
                            title="Ciutkan navigasi"
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] text-[var(--ll-text-secondary)] transition-colors duration-150 hover:bg-[var(--ll-muted)] hover:text-[var(--ll-text)]"
                        >
                            <IconPanelLeftClose size={16} />
                        </button>
                    )}
                </div>

                {collapsed && (
                    <div className="flex justify-center border-b border-[var(--ll-border)] py-2">
                        <button
                            type="button"
                            onClick={() => setCollapsed(false)}
                            aria-label="Perluas navigasi"
                            title="Perluas navigasi"
                            className="flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--ll-text-secondary)] transition-colors duration-150 hover:bg-[var(--ll-muted)] hover:text-[var(--ll-text)]"
                        >
                            <IconPanelLeftOpen size={16} />
                        </button>
                    </div>
                )}

                <nav className="flex-1 overflow-y-auto px-2.5 py-3" aria-label="Navigasi utama">
                    {!collapsed && (
                        <p className="mb-1.5 px-2.5 text-[11px] font-medium tracking-wider text-[var(--ll-text-secondary)] uppercase">
                            Latihan
                        </p>
                    )}
                    <ul className="space-y-0.5">
                        {PRIMARY_NAV_ITEMS.map((item) => {
                            const active = isActive(item.href);
                            const Icon = item.icon;
                            return (
                                <li key={item.key}>
                                    <Link
                                        href={item.href}
                                        title={collapsed ? item.label : undefined}
                                        aria-current={active ? 'page' : undefined}
                                        className={`group relative flex items-center rounded-[6px] px-2.5 py-2 text-[13.5px] transition-colors duration-150 ${
                                            collapsed ? 'justify-center' : 'gap-2.5'
                                        } ${
                                            active
                                                ? 'bg-[var(--ll-muted)] font-medium text-[var(--ll-text)]'
                                                : 'text-[var(--ll-text-secondary)] hover:bg-[var(--ll-muted)]/60 hover:text-[var(--ll-text)]'
                                        }`}
                                    >
                                        {active && (
                                            <span
                                                aria-hidden="true"
                                                className="absolute top-1.5 bottom-1.5 left-0 w-[2.5px] rounded-r bg-[var(--ll-primary)]"
                                            />
                                        )}
                                        <Icon
                                            size={16}
                                            className={
                                                active
                                                    ? 'shrink-0 text-[var(--ll-text)]'
                                                    : 'shrink-0 text-[var(--ll-text-secondary)] group-hover:text-[var(--ll-text)]'
                                            }
                                        />
                                        {!collapsed && <span className="truncate">{item.label}</span>}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>

                    {authUser?.role === 'admin' && (
                        <div className="mt-5 border-t border-[var(--ll-border)] pt-4">
                            {!collapsed && (
                                <p className="mb-1.5 px-2.5 text-[11px] font-medium tracking-wider text-[var(--ll-text-secondary)] uppercase">
                                    Admin
                                </p>
                            )}
                            <ul className="space-y-0.5">
                                {ADMIN_NAV_ITEMS.map((item) => {
                                    const active = isActive(item.href);
                                    const Icon = item.icon;
                                    return (
                                        <li key={item.key}>
                                            <Link
                                                href={item.href}
                                                title={collapsed ? item.label : undefined}
                                                aria-current={active ? 'page' : undefined}
                                                className={`group relative flex items-center rounded-[6px] px-2.5 py-2 text-[13.5px] transition-colors duration-150 ${
                                                    collapsed ? 'justify-center' : 'gap-2.5'
                                                } ${
                                                    active
                                                        ? 'bg-[var(--ll-muted)] font-medium text-[var(--ll-text)]'
                                                        : 'text-[var(--ll-text-secondary)] hover:bg-[var(--ll-muted)]/60 hover:text-[var(--ll-text)]'
                                                }`}
                                            >
                                                {active && (
                                                    <span
                                                        aria-hidden="true"
                                                        className="absolute top-1.5 bottom-1.5 left-0 w-[2.5px] rounded-r bg-[var(--ll-primary)]"
                                                    />
                                                )}
                                                <Icon
                                                    size={16}
                                                    className={
                                                        active
                                                            ? 'shrink-0 text-[var(--ll-text)]'
                                                            : 'shrink-0 text-[var(--ll-text-secondary)] group-hover:text-[var(--ll-text)]'
                                                    }
                                                />
                                                {!collapsed && <span className="truncate">{item.label}</span>}
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    )}
                </nav>

                {/* Compact user account section */}
                <div className="border-t border-[var(--ll-border)] p-2.5">
                    {collapsed ? (
                        <div className="flex flex-col items-center gap-1.5">
                            <Link
                                href="/app/settings"
                                title={authUser ? `${authUser.name} — Pengaturan` : 'Pengaturan'}
                                className={`flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-semibold transition-colors duration-150 ${
                                    isActive('/app/settings')
                                        ? 'bg-[var(--ll-primary)] text-[var(--ll-primary-fg)]'
                                        : 'bg-[var(--ll-muted)] text-[var(--ll-text)] hover:bg-[var(--ll-border)]'
                                }`}
                            >
                                {initials}
                            </Link>
                            <button
                                type="button"
                                onClick={handleLogout}
                                title="Keluar"
                                aria-label="Keluar"
                                className="flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--ll-text-secondary)] transition-colors duration-150 hover:bg-[var(--ll-muted)] hover:text-[var(--ll-text)]"
                            >
                                <IconLogOut size={15} />
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-1.5">
                            <div className="flex items-center gap-2.5 rounded-[6px] px-2 py-1.5">
                                <span
                                    aria-hidden="true"
                                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--ll-border)] bg-[var(--ll-muted)] text-[11px] font-semibold text-[var(--ll-text)]"
                                >
                                    {initials}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-[13px] font-medium text-[var(--ll-text)]">
                                        {authUser?.name ?? 'Pengguna'}
                                    </p>
                                    <p className="truncate text-[11.5px] text-[var(--ll-text-secondary)]">
                                        {authUser?.email ?? ''}
                                    </p>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-1">
                                <Link
                                    href="/app/settings"
                                    aria-current={isActive('/app/settings') ? 'page' : undefined}
                                    className={`flex items-center justify-center gap-1.5 rounded-[6px] px-2 py-1.5 text-[12px] transition-colors duration-150 ${
                                        isActive('/app/settings')
                                            ? 'bg-[var(--ll-muted)] font-medium text-[var(--ll-text)]'
                                            : 'text-[var(--ll-text-secondary)] hover:bg-[var(--ll-muted)]/70 hover:text-[var(--ll-text)]'
                                    }`}
                                >
                                    <IconSettings size={14} />
                                    <span>Pengaturan</span>
                                </Link>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="flex items-center justify-center gap-1.5 rounded-[6px] px-2 py-1.5 text-[12px] text-[var(--ll-text-secondary)] transition-colors duration-150 hover:bg-[var(--ll-muted)]/70 hover:text-[var(--ll-text)]"
                                >
                                    <IconLogOut size={14} />
                                    <span>Keluar</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                {/* Compact topbar */}
                <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between border-b border-[var(--ll-border)] bg-[var(--ll-surface)] px-6 lg:px-8">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((v) => !v)}
                            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                            aria-expanded={mobileMenuOpen}
                            className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--ll-border)] text-[var(--ll-text)] hover:bg-[var(--ll-muted)] md:hidden"
                        >
                            {mobileMenuOpen ? <IconX size={16} /> : <IconMenu size={16} />}
                        </button>
                        <span className="truncate text-[14px] font-medium text-[var(--ll-text)]">
                            {title ?? 'LogicLab'}
                        </span>
                    </div>

                    <div className="flex items-center gap-3">
                        {!runnerConfigured && (
                            <span
                                className="hidden items-center gap-1.5 rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-muted)] px-2.5 py-1 text-[12px] text-[var(--ll-warning)] sm:inline-flex"
                                title="Layanan eksekusi kode sedang tidak tersedia sementara"
                            >
                                <span
                                    aria-hidden="true"
                                    className="h-1.5 w-1.5 rounded-full bg-[var(--ll-warning)]"
                                />
                                Eksekusi offline
                            </span>
                        )}
                        {!isActive('/app/challenges') && (
                            <Link
                                href="/app/challenges"
                                className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-3 text-[12.5px] font-medium text-[var(--ll-text)] transition-colors duration-150 hover:border-[var(--ll-outline)] hover:bg-[var(--ll-muted)]/60"
                            >
                                <IconCode2 size={14} />
                                <span>Daftar soal</span>
                            </Link>
                        )}
                    </div>
                </header>

                {/* Mobile navigation panel */}
                {mobileMenuOpen && (
                    <nav
                        aria-label="Navigasi seluler"
                        className="border-b border-[var(--ll-border)] bg-[var(--ll-surface)] px-6 py-3 md:hidden"
                    >
                        <ul className="space-y-0.5">
                            {PRIMARY_NAV_ITEMS.map((item) => {
                                const active = isActive(item.href);
                                const Icon = item.icon;
                                return (
                                    <li key={item.key}>
                                        <Link
                                            href={item.href}
                                            onClick={() => setMobileMenuOpen(false)}
                                            aria-current={active ? 'page' : undefined}
                                            className={`flex items-center gap-2.5 rounded-[6px] px-3 py-2 text-[14px] ${
                                                active
                                                    ? 'bg-[var(--ll-muted)] font-medium text-[var(--ll-text)]'
                                                    : 'text-[var(--ll-text-secondary)] hover:bg-[var(--ll-muted)]/60 hover:text-[var(--ll-text)]'
                                            }`}
                                        >
                                            <Icon size={16} />
                                            <span>{item.label}</span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>

                        {authUser?.role === 'admin' && (
                            <div className="mt-3 border-t border-[var(--ll-border)] pt-3">
                                <p className="mb-1 px-3 text-[11px] font-medium tracking-wider text-[var(--ll-text-secondary)] uppercase">
                                    Admin
                                </p>
                                <ul className="space-y-0.5">
                                    {ADMIN_NAV_ITEMS.map((item) => {
                                        const Icon = item.icon;
                                        return (
                                            <li key={item.key}>
                                                <Link
                                                    href={item.href}
                                                    onClick={() => setMobileMenuOpen(false)}
                                                    className="flex items-center gap-2.5 rounded-[6px] px-3 py-2 text-[14px] text-[var(--ll-text-secondary)] hover:bg-[var(--ll-muted)]/60 hover:text-[var(--ll-text)]"
                                                >
                                                    <Icon size={16} />
                                                    <span>{item.label}</span>
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        )}

                        <div className="mt-3 flex items-center justify-between border-t border-[var(--ll-border)] pt-3">
                            <div className="min-w-0">
                                <p className="truncate text-[13px] font-medium text-[var(--ll-text)]">
                                    {authUser?.name ?? 'Pengguna'}
                                </p>
                                <p className="truncate text-[12px] text-[var(--ll-text-secondary)]">
                                    {authUser?.email ?? ''}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Link
                                    href="/app/settings"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="rounded-[6px] border border-[var(--ll-border)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--ll-text)] hover:bg-[var(--ll-muted)]"
                                >
                                    Pengaturan
                                </Link>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="rounded-[6px] border border-[var(--ll-border)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--ll-error)] hover:bg-[var(--ll-muted)]"
                                >
                                    Keluar
                                </button>
                            </div>
                        </div>
                    </nav>
                )}

                {status && (
                    <div
                        role="status"
                        className="border-b border-[var(--ll-border)] bg-[var(--ll-muted)] px-6 py-2.5 text-[13px] text-[var(--ll-text)] lg:px-8"
                    >
                        <div className="mx-auto max-w-[1360px]">{status}</div>
                    </div>
                )}

                <main
                    className={
                        fullBleed ? 'flex-1' : 'mx-auto w-full max-w-[1360px] flex-1 px-6 py-6 lg:px-8 lg:py-8'
                    }
                >
                    {children}
                </main>
            </div>
        </div>
    );
}
