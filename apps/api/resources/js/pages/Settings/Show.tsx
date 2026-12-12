import { Form, Head } from '@inertiajs/react';

import { AppShell } from '@/layouts/AppShell';

interface Props {
    settings: {
        name: string;
        email: string;
        role: string;
        targetRole: string;
        preferredLanguage: string;
        dailyBudgetMinutes: number;
        timezone: string;
    };
}

export default function SettingsShow({ settings }: Props) {
    return (
        <AppShell title="Pengaturan">
            <Head title="Pengaturan — LogicLab" />

            <div className="max-w-xl space-y-6">
                <header className="border-b border-[var(--ll-border)] pb-5">
                    <h1 className="text-[28px] leading-[1.2] font-semibold tracking-tight">
                        Pengaturan akun
                    </h1>
                    <p className="mt-1 text-[14px] text-[var(--ll-text-secondary)]">
                        {settings.email} · Peran: {settings.role}
                    </p>
                </header>

                <Form
                    action="/app/settings"
                    method="put"
                    className="space-y-4 rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-6"
                >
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
                                    defaultValue={settings.name}
                                    required
                                    className="mt-1.5 w-full rounded-md border border-[var(--ll-outline)] px-3 py-2 text-[14px]"
                                />
                                {errors.name && (
                                    <p className="mt-1 text-[12px] text-[var(--ll-error)]">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="target_role" className="block text-[13px] font-medium">
                                    Target peran
                                </label>
                                <select
                                    id="target_role"
                                    name="target_role"
                                    defaultValue={settings.targetRole}
                                    className="mt-1.5 w-full rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3 py-2 text-[14px]"
                                >
                                    <option value="backend_developer">Backend Developer</option>
                                    <option value="junior_swe">Junior Software Engineer</option>
                                    <option value="student">Mahasiswa / Persiapan Magang</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="daily_budget_minutes"
                                        className="block text-[13px] font-medium"
                                    >
                                        Target harian (menit)
                                    </label>
                                    <input
                                        id="daily_budget_minutes"
                                        name="daily_budget_minutes"
                                        type="number"
                                        min={10}
                                        max={180}
                                        defaultValue={settings.dailyBudgetMinutes}
                                        className="mt-1.5 w-full rounded-md border border-[var(--ll-outline)] px-3 py-2 text-[14px]"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="timezone" className="block text-[13px] font-medium">
                                        Zona waktu
                                    </label>
                                    <input
                                        id="timezone"
                                        name="timezone"
                                        type="text"
                                        defaultValue={settings.timezone}
                                        className="mt-1.5 w-full rounded-md border border-[var(--ll-outline)] px-3 py-2 text-[14px]"
                                    />
                                </div>
                            </div>

                            <div className="pt-2">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-md bg-[var(--ll-primary)] px-4 py-2 text-[14px] font-medium text-white hover:bg-black disabled:opacity-60"
                                >
                                    {processing ? 'Menyimpan...' : 'Simpan perubahan'}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </AppShell>
    );
}
