import { Form, Head, router } from '@inertiajs/react';

import { AppShell } from '@/layouts/AppShell';
import { formatDifficulty } from '@/types/logiclab';

interface AdminVersionRow {
    version_id: number;
    slug: string;
    title: string;
    version: number;
    difficulty: string;
    kind: string;
    status: string;
    public_cases: number;
    hidden_cases: number;
    has_reference: boolean;
    reference_validated: boolean;
}

interface AdminTopicOption {
    slug: string;
    name: string;
}

interface Props {
    versions: AdminVersionRow[];
    topics: AdminTopicOption[];
}

export default function AdminChallenges({ versions, topics }: Props) {
    function validateVersion(versionId: number) {
        router.post(`/admin/versions/${versionId}/validate`);
    }

    function publishVersion(versionId: number) {
        router.post(`/admin/versions/${versionId}/publish`);
    }

    return (
        <AppShell title="Admin — Authoring soal">
            <Head title="Admin soal — LogicLab" />

            <div className="space-y-10">
                <header className="border-b border-[var(--ll-border)] pb-5">
                    <h1 className="text-[28px] leading-[1.2] font-semibold tracking-tight">Manajemen versi soal</h1>
                    <p className="mt-1 text-[14px] text-[var(--ll-text-secondary)]">
                        Setiap perubahan konten membuat versi baru. Versi terbit bersifat immutable agar riwayat
                        percobaan tetap dapat direproduksi.
                    </p>
                </header>

                <section aria-labelledby="versions-table-heading">
                    <h2 id="versions-table-heading" className="text-[16px] font-semibold">
                        Versi soal ({versions.length})
                    </h2>

                    <div className="mt-3 overflow-x-auto rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]">
                        <table className="w-full border-collapse text-left text-[13px]">
                            <thead>
                                <tr className="border-b border-[var(--ll-border)] text-[12px] text-[var(--ll-text-secondary)]">
                                    <th className="px-4 py-3">Soal</th>
                                    <th className="px-4 py-3">Versi</th>
                                    <th className="px-4 py-3">Level</th>
                                    <th className="px-4 py-3">Fixtures (pub/hid)</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--ll-border)]">
                                {versions.map((row) => (
                                    <tr key={row.version_id}>
                                        <td className="px-4 py-3">
                                            <p className="font-medium">{row.title}</p>
                                            <p className="font-mono text-[11px] text-[var(--ll-text-secondary)]">
                                                {row.slug}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3 font-mono">v{row.version}</td>
                                        <td className="px-4 py-3">{formatDifficulty(row.difficulty)}</td>
                                        <td className="px-4 py-3 font-mono">
                                            {row.public_cases} / {row.hidden_cases} · ref:{' '}
                                            {row.has_reference ? 'ya' : 'tidak'}
                                            {row.reference_validated ? ' · tervalidasi' : ''}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={
                                                    row.status === 'published'
                                                        ? 'font-medium text-[var(--ll-success)]'
                                                        : 'text-[var(--ll-text-secondary)]'
                                                }
                                            >
                                                {row.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => validateVersion(row.version_id)}
                                                    className="rounded-md border border-[var(--ll-border)] px-3 py-1.5 text-[12px] font-medium hover:border-[var(--ll-outline)] hover:bg-[var(--ll-muted)]"
                                                >
                                                    Validasi
                                                </button>
                                                {row.status === 'draft' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => publishVersion(row.version_id)}
                                                        className="rounded-md bg-[var(--ll-primary)] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-black"
                                                    >
                                                        Publish
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section aria-labelledby="new-draft-heading">
                    <h2 id="new-draft-heading" className="text-[16px] font-semibold">
                        Buat draft versi soal baru
                    </h2>

                    <Form
                        action="/admin/challenges"
                        method="post"
                        className="mt-3 space-y-4 rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-6 text-[13px]"
                    >
                        {({ errors, processing }) => (
                            <>
                                {errors.publish && <p className="text-[var(--ll-error)]">{errors.publish}</p>}
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label htmlFor="slug" className="block font-medium">
                                            Slug
                                        </label>
                                        <input
                                            id="slug"
                                            name="slug"
                                            required
                                            placeholder="reverse-string"
                                            className="mt-1 w-full rounded-md border border-[var(--ll-outline)] px-3 py-2 font-mono"
                                        />
                                        {errors.slug && (
                                            <p className="mt-1 text-[12px] text-[var(--ll-error)]">{errors.slug}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label htmlFor="title" className="block font-medium">
                                            Judul
                                        </label>
                                        <input
                                            id="title"
                                            name="title"
                                            required
                                            placeholder="Reverse String"
                                            className="mt-1 w-full rounded-md border border-[var(--ll-outline)] px-3 py-2"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                                    <div>
                                        <label htmlFor="topic_slug" className="block font-medium">
                                            Topik
                                        </label>
                                        <select
                                            id="topic_slug"
                                            name="topic_slug"
                                            className="mt-1 w-full rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3 py-2"
                                        >
                                            {topics.map((t) => (
                                                <option key={t.slug} value={t.slug}>
                                                    {t.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="difficulty" className="block font-medium">
                                            Level
                                        </label>
                                        <select
                                            id="difficulty"
                                            name="difficulty"
                                            className="mt-1 w-full rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3 py-2"
                                        >
                                            <option value="beginner">Dasar</option>
                                            <option value="easy">Mudah</option>
                                            <option value="medium">Menengah</option>
                                            <option value="hard">Sulit</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="kind" className="block font-medium">
                                            Jenis
                                        </label>
                                        <select
                                            id="kind"
                                            name="kind"
                                            className="mt-1 w-full rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3 py-2"
                                        >
                                            <option value="algorithm">Algorithm</option>
                                            <option value="business">Business Logic</option>
                                            <option value="debugging">Debugging</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="estimated_minutes" className="block font-medium">
                                            Estimasi (mnt)
                                        </label>
                                        <input
                                            id="estimated_minutes"
                                            name="estimated_minutes"
                                            type="number"
                                            defaultValue={15}
                                            className="mt-1 w-full rounded-md border border-[var(--ll-outline)] px-3 py-2"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="function_signature" className="block font-medium">
                                        Signature fungsi
                                    </label>
                                    <input
                                        id="function_signature"
                                        name="function_signature"
                                        required
                                        placeholder="reverseString(text)"
                                        className="mt-1 w-full rounded-md border border-[var(--ll-outline)] px-3 py-2 font-mono"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="statement" className="block font-medium">
                                        Deskripsi soal
                                    </label>
                                    <textarea
                                        id="statement"
                                        name="statement"
                                        rows={4}
                                        required
                                        className="mt-1 w-full rounded-md border border-[var(--ll-outline)] p-3"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="constraints" className="block font-medium">
                                        Batasan
                                    </label>
                                    <input
                                        id="constraints"
                                        name="constraints"
                                        required
                                        className="mt-1 w-full rounded-md border border-[var(--ll-outline)] px-3 py-2"
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label htmlFor="starter_code" className="block font-medium">
                                            Starter code (JS)
                                        </label>
                                        <textarea
                                            id="starter_code"
                                            name="starter_code"
                                            rows={4}
                                            required
                                            className="mt-1 w-full rounded-md border border-[var(--ll-outline)] p-3 font-mono text-[12px]"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="reference_code" className="block font-medium">
                                            Solusi referensi (JS)
                                        </label>
                                        <textarea
                                            id="reference_code"
                                            name="reference_code"
                                            rows={4}
                                            required
                                            className="mt-1 w-full rounded-md border border-[var(--ll-outline)] p-3 font-mono text-[12px]"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label htmlFor="public_input_json" className="block font-medium">
                                            Public input JSON (array argumen)
                                        </label>
                                        <input
                                            id="public_input_json"
                                            name="public_input_json"
                                            required
                                            placeholder='["halo"]'
                                            className="mt-1 w-full rounded-md border border-[var(--ll-outline)] px-3 py-2 font-mono"
                                        />
                                        {errors.public_input_json && (
                                            <p className="mt-1 text-[12px] text-[var(--ll-error)]">
                                                {errors.public_input_json}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label htmlFor="public_expected_json" className="block font-medium">
                                            Public expected JSON
                                        </label>
                                        <input
                                            id="public_expected_json"
                                            name="public_expected_json"
                                            required
                                            placeholder='"olah"'
                                            className="mt-1 w-full rounded-md border border-[var(--ll-outline)] px-3 py-2 font-mono"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label htmlFor="hidden_input_json" className="block font-medium">
                                            Hidden input JSON
                                        </label>
                                        <input
                                            id="hidden_input_json"
                                            name="hidden_input_json"
                                            required
                                            placeholder='[""]'
                                            className="mt-1 w-full rounded-md border border-[var(--ll-outline)] px-3 py-2 font-mono"
                                        />
                                        {errors.hidden_input_json && (
                                            <p className="mt-1 text-[12px] text-[var(--ll-error)]">
                                                {errors.hidden_input_json}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label htmlFor="hidden_expected_json" className="block font-medium">
                                            Hidden expected JSON
                                        </label>
                                        <input
                                            id="hidden_expected_json"
                                            name="hidden_expected_json"
                                            required
                                            placeholder='""'
                                            className="mt-1 w-full rounded-md border border-[var(--ll-outline)] px-3 py-2 font-mono"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-md bg-[var(--ll-primary)] px-4 py-2 text-[14px] font-medium text-white hover:bg-black disabled:opacity-60"
                                >
                                    {processing ? 'Menyimpan...' : 'Simpan sebagai draft'}
                                </button>
                            </>
                        )}
                    </Form>
                </section>
            </div>
        </AppShell>
    );
}
