import { Form, Head, router } from '@inertiajs/react';
import { useState } from 'react';

interface DiagnosticOption {
    value: string;
    label: string;
}

interface DiagnosticItem {
    id: string;
    topic: string;
    prompt: string;
    options: DiagnosticOption[];
}

interface Props {
    initial: {
        targetRole: string;
        preferredLanguage: string;
        dailyBudgetMinutes: number;
        experienceLevel: string;
        timezone: string;
    };
    diagnosticItems: DiagnosticItem[];
}

export default function OnboardingShow({ initial, diagnosticItems }: Props) {
    const [showDiagnostic, setShowDiagnostic] = useState(false);

    function handleSkip() {
        router.post('/onboarding/skip');
    }

    return (
        <>
            <Head title="Rencana belajar — LogicLab" />

            <div className="min-h-screen bg-[var(--ll-canvas)] px-4 py-10 text-[var(--ll-text)]">
                <main className="mx-auto w-full max-w-2xl rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-6 md:p-8">
                    <p className="text-[12px] text-[var(--ll-text-secondary)]">Langkah awal</p>
                    <h1 className="mt-1 text-[28px] leading-[1.2] font-semibold tracking-tight">
                        Atur fokus latihan kamu
                    </h1>
                    <p className="mt-2 text-[14px] text-[var(--ll-text-secondary)]">
                        Pengaturan ini menentukan rekomendasi soal harian dan jadwal review. Kamu juga
                        bisa mengambil diagnostik singkat 5 butir (opsional) atau langsung mulai jalur
                        fondasi.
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

                                {/* Optional 5-item placement diagnostic */}
                                <div className="border-t border-[var(--ll-border)] pt-5">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <p className="text-[14px] font-semibold">
                                                Diagnostik penempatan (opsional · 5 butir)
                                            </p>
                                            <p className="text-[12px] text-[var(--ll-text-secondary)]">
                                                Mencakup logika dasar, string, array, hash map, dan debugging.
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setShowDiagnostic((v) => !v)}
                                            className="rounded-md border border-[var(--ll-outline)] px-3 py-1.5 text-[12px] font-medium hover:bg-[var(--ll-muted)]"
                                        >
                                            {showDiagnostic ? 'Sembunyikan diagnostik' : 'Ikuti diagnostik'}
                                        </button>
                                    </div>

                                    {showDiagnostic && (
                                        <div className="mt-4 space-y-4">
                                            {diagnosticItems.map((item, idx) => (
                                                <fieldset
                                                    key={item.id}
                                                    className="rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] p-4"
                                                >
                                                    <legend className="text-[13px] font-medium">
                                                        {idx + 1}. [{item.topic}] {item.prompt}
                                                    </legend>
                                                    <div className="mt-2.5 space-y-2">
                                                        {item.options.map((opt) => (
                                                            <label
                                                                key={opt.value}
                                                                className="flex items-start gap-2.5 text-[13px] text-[var(--ll-text)]"
                                                            >
                                                                <input
                                                                    type="radio"
                                                                    name={item.id}
                                                                    value={opt.value}
                                                                    className="mt-0.5"
                                                                />
                                                                <span>{opt.label}</span>
                                                            </label>
                                                        ))}
                                                    </div>
                                                </fieldset>
                                            ))}
                                        </div>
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
