import { Form, Head, Link } from '@inertiajs/react';

export default function Register() {
    return (
        <>
            <Head title="Daftar — LogicLab" />

            <div className="flex min-h-screen flex-col justify-between bg-[var(--ll-canvas)] px-4 py-8 text-[var(--ll-text)]">
                <header className="mx-auto flex w-full max-w-md items-center justify-between">
                    <span className="text-[16px] font-semibold tracking-tight">LogicLab</span>
                    <Link
                        href="/login"
                        className="text-[13px] text-[var(--ll-text-secondary)] underline underline-offset-4 hover:text-[var(--ll-text)]"
                    >
                        Sudah punya akun? Masuk
                    </Link>
                </header>

                <main className="mx-auto my-12 w-full max-w-md rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-6 md:p-8">
                    <h1 className="text-[24px] font-semibold tracking-tight">Buat akun LogicLab</h1>
                    <p className="mt-1.5 text-[14px] text-[var(--ll-text-secondary)]">
                        Mulai latihan logika dan persiapan technical interview secara terstruktur.
                    </p>

                    <Form action="/register" method="post" className="mt-6 space-y-4">
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label htmlFor="name" className="block text-[13px] font-medium">
                                        Nama
                                    </label>
                                    <input
                                        id="name"
                                        name="name"
                                        type="text"
                                        autoComplete="name"
                                        required
                                        className="mt-1.5 w-full rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3 py-2 text-[14px]"
                                    />
                                    {errors.name && (
                                        <p className="mt-1 text-[12px] text-[var(--ll-error)]">{errors.name}</p>
                                    )}
                                </div>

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
                                        className="mt-1.5 w-full rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3 py-2 text-[14px]"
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
                                        autoComplete="new-password"
                                        required
                                        className="mt-1.5 w-full rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3 py-2 text-[14px]"
                                    />
                                    {errors.password && (
                                        <p className="mt-1 text-[12px] text-[var(--ll-error)]">{errors.password}</p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="password_confirmation"
                                        className="block text-[13px] font-medium"
                                    >
                                        Konfirmasi kata sandi
                                    </label>
                                    <input
                                        id="password_confirmation"
                                        name="password_confirmation"
                                        type="password"
                                        autoComplete="new-password"
                                        required
                                        className="mt-1.5 w-full rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3 py-2 text-[14px]"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full rounded-md bg-[var(--ll-primary)] px-4 py-2.5 text-[14px] font-medium text-[var(--ll-primary-fg)] hover:bg-black disabled:opacity-60"
                                >
                                    {processing ? 'Menyimpan...' : 'Buat akun'}
                                </button>
                            </>
                        )}
                    </Form>
                </main>

                <footer className="mx-auto w-full max-w-md text-[12px] text-[var(--ll-text-secondary)]">
                    Kode latihan kamu bersifat privat secara default.
                </footer>
            </div>
        </>
    );
}
