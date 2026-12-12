import { Form, Head, router } from '@inertiajs/react';

interface Props {
    initial: {
        targetRole: string;
        preferredLanguage: string;
        dailyBudgetMinutes: number;
        experienceLevel: string;
        timezone: string;
    };
}

export default function OnboardingShow({ initial }: Props) {
    function handleSkip() {
        router.post('/onboarding/skip');
    }

    return (
        <>
            <Head title="Rencana belajar — LogicLab" />

            <div className="min-h-screen bg-[var(--ll-canvas)] px-4 py-10 text-[var(--ll-text)]">
                <main className="mx-auto w-full max-w-xl rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-6 md:p-8">
                    <p className="text-[12px] text-[var(--ll-text-secondary)]">Langkah awal</p>
                    <h1 className="mt-1 text-[28px] leading-[1.2] font-semibold tracking-tight">
                        Atur fokus latihan kamu
                    </h1>
                    <p className="mt-2 text-[14px] text-[var(--ll-text-secondary)]">
                        Pengaturan ini menentukan rekomendasi soal harian dan jadwal review. Kamu bisa
                        mengubahnya kapan saja di Pengaturan.
                    </p>

                    <Form action="/onboarding" method="post" className="mt-6 space-y-5">
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label htmlFor="target_role" className="block text-[13px] font-medium">
                                        Target peran
                                    </label>
                                    <select
                                        id="target_role"
                                        name="target_role"
                                        defaultValue={initial.targetRole}
                                        className="mt-1.5 w-full rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3 py-2 text-[14px]"
                                    >
                                        <option value="backend_developer">Backend Developer</option>
                                        <option value="junior_swe">Junior Software Engineer</option>
                                        <option value="student">Mahasiswa / Persiapan Magang</option>
                                    </select>
                                    {errors.target_role && (
                                        <p className="mt-1 text-[12px] text-[var(--ll-error)]">
                                            {errors.target_role}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="preferred_language"
                                        className="block text-[13px] font-medium"
                                    >
                                        Bahasa latihan
                                    </label>
                                    <select
                                        id="preferred_language"
                                        name="preferred_language"
                                        defaultValue={initial.preferredLanguage}
                                        className="mt-1.5 w-full rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3 py-2 text-[14px]"
                                    >
                                        <option value="javascript">JavaScript (Node 22 — tersedia saat ini)</option>
                                    </select>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="daily_budget_minutes"
                                            className="block text-[13px] font-medium"
                                        >
                                            Durasi harian
                                        </label>
                                        <select
                                            id="daily_budget_minutes"
                                            name="daily_budget_minutes"
                                            defaultValue={String(initial.dailyBudgetMinutes)}
                                            className="mt-1.5 w-full rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3 py-2 text-[14px]"
                                        >
                                            <option value="15">15 menit / hari</option>
                                            <option value="30">30 menit / hari</option>
                                            <option value="60">60 menit / hari</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="experience_level"
                                            className="block text-[13px] font-medium"
                                        >
                                            Pengalaman coding
                                        </label>
                                        <select
                                            id="experience_level"
                                            name="experience_level"
                                            defaultValue={initial.experienceLevel}
                                            className="mt-1.5 w-full rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3 py-2 text-[14px]"
                                        >
                                            <option value="beginner">Pemula (jalur fondasi)</option>
                                            <option value="intermediate">Menengah (algoritma & backend)</option>
                                            <option value="experienced">Berpengalaman (review interview)</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="timezone" className="block text-[13px] font-medium">
                                        Zona waktu
                                    </label>
                                    <input
                                        id="timezone"
                                        name="timezone"
                                        type="text"
                                        defaultValue={initial.timezone}
                                        className="mt-1.5 w-full rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3 py-2 text-[14px]"
                                    />
                                    {errors.timezone && (
                                        <p className="mt-1 text-[12px] text-[var(--ll-error)]">
                                            {errors.timezone}
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                                    <button
                                        type="button"
                                        onClick={handleSkip}
                                        className="text-[13px] text-[var(--ll-text-secondary)] underline underline-offset-4 hover:text-[var(--ll-text)]"
                                    >
                                        Lewati, mulai dari jalur fondasi
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="rounded-md bg-[var(--ll-primary)] px-5 py-2.5 text-[14px] font-medium text-[var(--ll-primary-fg)] hover:bg-black disabled:opacity-60"
                                    >
                                        {processing ? 'Menyimpan...' : 'Simpan dan mulai'}
                                    </button>
                                </div>
                            </>
                        )}
                    </Form>
                </main>
            </div>
        </>
    );
}
