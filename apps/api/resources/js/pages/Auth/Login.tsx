import { Form, Head, Link } from '@inertiajs/react';

import { BrandLogo } from '@/components/BrandLogo';

export default function Login() {
    return (
        <>
            <Head title="Masuk — LogicLab" />

            <div className="flex min-h-screen flex-col justify-between bg-[var(--ll-canvas)] px-4 py-8 text-[var(--ll-text)]">
                <header className="mx-auto flex w-full max-w-md items-center justify-between">
                    <BrandLogo size={28} />
                    <Link
                        href="/register"
                        className="text-[13px] text-[var(--ll-text-secondary)] underline underline-offset-4 hover:text-[var(--ll-text)]"
                    >
                        Buat akun
                    </Link>
                </header>

                <main className="mx-auto my-12 w-full max-w-md rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-6 md:p-8">
                    <h1 className="text-[24px] font-semibold tracking-tight">Masuk ke ruang latihan</h1>
                    <p className="mt-1.5 text-[14px] text-[var(--ll-text-secondary)]">
                        Lanjutkan draft kode, jadwal review, dan riwayat percobaan kamu.
                    </p>

                    <Form action="/login" method="post" className="mt-6 space-y-4">
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label htmlFor="email" className="block text-[13px] font-medium">
                                        Email
                                    </label>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        required
                                        className="mt-1.5 w-full rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3 py-2 text-[14px] text-[var(--ll-text)]"
                                    />
                                    {errors.email && (
                                        <p className="mt-1 text-[12px] text-[var(--ll-error)]">{errors.email}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="password" className="block text-[13px] font-medium">
                                        Kata sandi
                                    </label>
                                    <input
                                        id="password"
                                        name="password"
                                        type="password"
                                        autoComplete="current-password"
                                        required
                                        className="mt-1.5 w-full rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3 py-2 text-[14px] text-[var(--ll-text)]"
                                    />
                                    {errors.password && (
                                        <p className="mt-1 text-[12px] text-[var(--ll-error)]">{errors.password}</p>
                                    )}
                                </div>

                                <label className="flex items-center gap-2 text-[13px] text-[var(--ll-text-secondary)]">
                                    <input
                                        type="checkbox"
                                        name="remember"
                                        value="1"
                                        className="h-4 w-4 rounded border-[var(--ll-outline)]"
                                    />
                                    <span>Ingat perangkat ini</span>
                                </label>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full rounded-md bg-[var(--ll-primary)] px-4 py-2.5 text-[14px] font-medium text-[var(--ll-primary-fg)] hover:bg-black disabled:opacity-60"
                                >
                                    {processing ? 'Memeriksa...' : 'Masuk'}
                                </button>
                            </>
                        )}
                    </Form>
                </main>

                <footer className="mx-auto w-full max-w-md text-[12px] text-[var(--ll-text-secondary)]">
                    Think first. Code better.
                </footer>
            </div>
        </>
    );
}
