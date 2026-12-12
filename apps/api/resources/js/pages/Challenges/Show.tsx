import { Head, Link, usePage } from '@inertiajs/react';
import {
    type CSSProperties,
    type KeyboardEvent,
    type MouseEvent as ReactMouseEvent,
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react';

import { apiJson } from '@/lib/csrf';
import {
    type SharedProps,
    formatDifficulty,
    formatSubmissionStatus,
} from '@/types/logiclab';

interface ExampleItem {
    input: string;
    output: string;
    explanation?: string;
}

interface HintItem {
    level: number;
    title: string;
    body: string;
}

interface EditorialData {
    summary: string;
    complexity: string;
    pitfalls: string;
    reference_code: string;
}

interface PublicTest {
    order: number;
    input_json: string;
    expected_json: string;
    category: string;
}

interface SubmissionSummary {
    id: number;
    mode: string;
    status: string;
    passed_count: number;
    total_count: number;
    runtime_ms: number | null;
    created_label: string;
}

interface SafeCaseResult {
    id: number;
    order: number;
    visibility: string;
    category: string;
    outcome: string;
    runtime_ms: number | null;
    actual: string | null;
    expected: string | null;
    stderr: string | null;
}

interface ExecutionDetail {
    id: number;
    mode: string;
    status: string;
    passedCount: number;
    totalCount: number;
    runtimeMs: number | null;
    memoryKb: number | null;
    errorMessage: string | null;
    completedAt: string | null;
    cases: SafeCaseResult[];
}

interface Props {
    challenge: {
        slug: string;
        versionId: number;
        version: number;
        title: string;
        topic: string;
        difficulty: string;
        kind: string;
        estimatedMinutes: number;
        statement: string;
        constraints: string;
        examples: ExampleItem[];
        functionSignature: string;
        hiddenTestCount: number;
        isSolved: boolean;
    };
    template: {
        language: string;
        filename: string;
        starterCode: string;
        pinnedRuntime: string;
    };
    publicTests: PublicTest[];
    draft: {
        source: string;
        revision: number;
        updatedAt: string;
    } | null;
    hints: {
        total: number;
        unlocked: HintItem[];
    };
    editorial: EditorialData | null;
    note: {
        content: string;
        bookmarked: boolean;
        updatedAt: string;
    } | null;
    submissions: SubmissionSummary[];
}

type SaveState = 'idle' | 'saving' | 'saved' | 'offline' | 'conflict';

export default function ChallengeShow({
    challenge,
    template,
    publicTests,
    draft,
    hints: initialHints,
    editorial: initialEditorial,
    note: initialNote,
    submissions: initialSubmissions,
}: Props) {
    const { authUser, runnerConfigured } = usePage<SharedProps>().props;
    const localKey = `logiclab:draft:${authUser?.id ?? 'anon'}:v${challenge.versionId}:${template.language}`;

    const [source, setSource] = useState<string>(() => draft?.source ?? template.starterCode);
    const [revision, setRevision] = useState<number | null>(draft?.revision ?? null);
    const [saveState, setSaveState] = useState<SaveState>(draft ? 'saved' : 'idle');
    const [conflictPayload, setConflictPayload] = useState<{
        latestRevision: number;
        latestSource: string;
    } | null>(null);

    const [leftTab, setLeftTab] = useState<'description' | 'submissions' | 'notes'>('description');
    const [consoleTab, setConsoleTab] = useState<'tests' | 'output'>('tests');
    const [mobileTab, setMobileTab] = useState<'description' | 'code' | 'output'>('description');
    const [splitPercent, setSplitPercent] = useState<number>(42);
    const [editorFontSize, setEditorFontSize] = useState<number>(14);
    const [confirmReset, setConfirmReset] = useState(false);

    const [customInput, setCustomInput] = useState<string>(publicTests[0]?.input_json ?? '[]');
    const [useCustomInput, setUseCustomInput] = useState(false);

    const [unlockedHints, setUnlockedHints] = useState<HintItem[]>(initialHints.unlocked);
    const [hintLoading, setHintLoading] = useState(false);
    const [editorial, setEditorial] = useState<EditorialData | null>(initialEditorial);
    const [confirmEditorial, setConfirmEditorial] = useState(false);

    const [noteContent, setNoteContent] = useState<string>(initialNote?.content ?? '');
    const [bookmarked, setBookmarked] = useState<boolean>(initialNote?.bookmarked ?? false);
    const [noteStatus, setNoteStatus] = useState<string | null>(null);

    const [submissions, setSubmissions] = useState<SubmissionSummary[]>(initialSubmissions);
    const [activeExecution, setActiveExecution] = useState<ExecutionDetail | null>(null);
    const [isExecuting, setIsExecuting] = useState(false);
    const [executionError, setExecutionError] = useState<string | null>(null);
    const [lastActionMode, setLastActionMode] = useState<'run' | 'submit'>('run');

    const runButtonRef = useRef<HTMLButtonElement | null>(null);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const dirtyRef = useRef(false);
    const saveTimerRef = useRef<number | null>(null);
    const pollTimerRef = useRef<number | null>(null);

    const persistDraft = useCallback(
        async (nextSource: string, expectedRevision: number | null) => {
            setSaveState('saving');

            try {
                const res = await apiJson<{
                    revision?: number;
                    latestRevision?: number;
                    latestSource?: string;
                }>(`/app/api/drafts/${challenge.versionId}/${template.language}`, {
                    method: 'PUT',
                    body: {
                        source: nextSource,
                        expected_revision: expectedRevision,
                    },
                });

                if (res.status === 409 && res.data.latestRevision !== undefined) {
                    setSaveState('conflict');
                    setConflictPayload({
                        latestRevision: res.data.latestRevision,
                        latestSource: res.data.latestSource ?? '',
                    });
                    return;
                }

                if (res.ok && res.data.revision !== undefined) {
                    setRevision(res.data.revision);
                    setSaveState('saved');
                    setConflictPayload(null);
                    dirtyRef.current = false;
                    try {
                        window.localStorage.removeItem(localKey);
                    } catch {
                        // ignore storage quota errors
                    }
                    return;
                }
            } catch {
                // fall through to offline local buffer
            }

            try {
                window.localStorage.setItem(localKey, nextSource);
            } catch {
                // ignore storage quota errors
            }
            setSaveState('offline');
        },
        [challenge.versionId, localKey, template.language],
    );

    // Debounced 800ms autosave
    useEffect(() => {
        if (!dirtyRef.current) return;

        if (saveTimerRef.current) {
            window.clearTimeout(saveTimerRef.current);
        }

        saveTimerRef.current = window.setTimeout(() => {
            void persistDraft(source, revision);
        }, 800);

        return () => {
            if (saveTimerRef.current) {
                window.clearTimeout(saveTimerRef.current);
            }
        };
    }, [persistDraft, revision, source]);

    useEffect(() => {
        return () => {
            if (pollTimerRef.current) {
                window.clearTimeout(pollTimerRef.current);
            }
        };
    }, []);

    function handleSourceChange(value: string) {
        dirtyRef.current = true;
        setSource(value);
        setSaveState('idle');
    }

    function pollExecution(submissionId: number, attempt = 0) {
        if (pollTimerRef.current) {
            window.clearTimeout(pollTimerRef.current);
        }

        const delay = Math.min(500 + attempt * 250, 2000);
        pollTimerRef.current = window.setTimeout(async () => {
            try {
                const res = await apiJson<ExecutionDetail>(`/app/api/executions/${submissionId}`);
                if (!res.ok) {
                    setIsExecuting(false);
                    setExecutionError('Gagal memeriksa status eksekusi.');
                    return;
                }

                setActiveExecution(res.data);

                if (res.data.status === 'queued' || res.data.status === 'running') {
                    if (attempt < 45) {
                        pollExecution(submissionId, attempt + 1);
                    } else {
                        setIsExecuting(false);
                        setExecutionError('Waktu tunggu polling eksekusi habis. Coba muat ulang.');
                    }
                    return;
                }

                setIsExecuting(false);
                setSubmissions((prev) => {
                    const exists = prev.some((row) => row.id === res.data.id);
                    const updated: SubmissionSummary = {
                        id: res.data.id,
                        mode: res.data.mode,
                        status: res.data.status,
                        passed_count: res.data.passedCount,
                        total_count: res.data.totalCount,
                        runtime_ms: res.data.runtimeMs,
                        created_label: 'baru saja',
                    };
                    return exists
                        ? prev.map((row) => (row.id === res.data.id ? updated : row))
                        : [updated, ...prev];
                });
            } catch {
                setIsExecuting(false);
                setExecutionError('Koneksi terputus saat mengambil hasil eksekusi.');
            }
        }, delay);
    }

    async function handleExecute(mode: 'run' | 'submit') {
        if (isExecuting) return;
        setLastActionMode(mode);
        setIsExecuting(true);
        setExecutionError(null);
        setConsoleTab('output');
        setMobileTab('output');

        if (dirtyRef.current) {
            await persistDraft(source, revision);
        }

        const idempotencyKey = `${mode}:${challenge.versionId}:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`;

        try {
            const endpoint = mode === 'run' ? '/app/api/runs' : '/app/api/submissions';
            const res = await apiJson<{
                submissionId?: number;
                status?: string;
                message?: string;
            }>(endpoint, {
                method: 'POST',
                body: {
                    challenge_version_id: challenge.versionId,
                    language: template.language,
                    source,
                    custom_input_json: mode === 'run' && useCustomInput ? customInput : null,
                    idempotency_key: idempotencyKey,
                },
            });

            if (!res.ok || !res.data.submissionId) {
                setIsExecuting(false);
                setExecutionError(res.data.message ?? 'Gagal mengirim kode ke antrean eksekusi.');
                return;
            }

            setActiveExecution({
                id: res.data.submissionId,
                mode,
                status: res.data.status ?? 'queued',
                passedCount: 0,
                totalCount: 0,
                runtimeMs: null,
                memoryKb: null,
                errorMessage: null,
                completedAt: null,
                cases: [],
            });

            pollExecution(res.data.submissionId, 0);
        } catch {
            setIsExecuting(false);
            setExecutionError('Tidak dapat terhubung ke server. Draft kode kamu tetap aman.');
        }
    }

    function handleEditorKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
        if (event.key === 'Escape') {
            event.preventDefault();
            runButtonRef.current?.focus();
            return;
        }

        if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
            event.preventDefault();
            void handleExecute('run');
            return;
        }

        if (event.key === 'Tab') {
            event.preventDefault();
            const target = event.currentTarget;
            const start = target.selectionStart;
            const end = target.selectionEnd;
            const next = `${source.slice(0, start)}    ${source.slice(end)}`;
            handleSourceChange(next);
            window.requestAnimationFrame(() => {
                target.selectionStart = start + 4;
                target.selectionEnd = start + 4;
            });
        }
    }

    function startResize(event: ReactMouseEvent<HTMLDivElement>) {
        event.preventDefault();
        const container = containerRef.current;
        if (!container) return;
        const rect = container.getBoundingClientRect();

        function onMove(moveEvent: MouseEvent) {
            const pct = ((moveEvent.clientX - rect.left) / rect.width) * 100;
            setSplitPercent(Math.min(62, Math.max(28, pct)));
        }

        function onUp() {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
        }

        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
    }

    async function handleUnlockNextHint() {
        const nextLevel = unlockedHints.length + 1;
        if (nextLevel > initialHints.total || hintLoading) return;
        setHintLoading(true);
        try {
            const res = await apiJson<{ hint?: HintItem }>(
                `/app/api/challenges/${challenge.versionId}/hints/${nextLevel}`,
                { method: 'POST' },
            );
            if (res.ok && res.data.hint) {
                setUnlockedHints((prev) => [...prev, res.data.hint as HintItem]);
            }
        } finally {
            setHintLoading(false);
        }
    }

    async function handleRevealEditorial() {
        const res = await apiJson<{ editorial?: EditorialData }>(
            `/app/api/challenges/${challenge.versionId}/editorial/reveal`,
            { method: 'POST' },
        );
        if (res.ok && res.data.editorial) {
            setEditorial(res.data.editorial);
            setConfirmEditorial(false);
        }
    }

    async function handleSaveNote(nextBookmark?: boolean) {
        const targetBookmark = nextBookmark ?? bookmarked;
        setNoteStatus('Menyimpan catatan...');
        const res = await apiJson<{ content?: string; bookmarked?: boolean }>(
            `/app/api/notes/${challenge.versionId}`,
            {
                method: 'PUT',
                body: { content: noteContent, bookmarked: targetBookmark },
            },
        );
        if (res.ok) {
            setBookmarked(targetBookmark);
            setNoteStatus('Catatan tersimpan');
        } else {
            setNoteStatus('Gagal menyimpan catatan');
        }
    }

    const activeStatusMeta = activeExecution ? formatSubmissionStatus(activeExecution.status) : null;
    const isInfraFailure =
        activeExecution?.status === 'service_unavailable' ||
        activeExecution?.status === 'system_error';

    const saveStatusLabel =
        saveState === 'saving'
            ? 'Menyimpan...'
            : saveState === 'saved'
              ? 'Tersimpan'
              : saveState === 'offline'
                ? 'Belum tersinkron (perangkat ini)'
                : saveState === 'conflict'
                  ? 'Konflik revisi'
                  : 'Draft lokal';

    return (
        <div className="flex h-screen flex-col overflow-hidden bg-[var(--ll-canvas)] text-[var(--ll-text)]">
            <Head title={`${challenge.title} — LogicLab`} />

            {/* Workspace topbar (56px) */}
            <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[var(--ll-border)] bg-[var(--ll-surface)] px-4">
                <div className="flex min-w-0 items-center gap-3">
                    <Link
                        href="/app/challenges"
                        className="rounded-md border border-[var(--ll-border)] px-2.5 py-1.5 text-[12px] text-[var(--ll-text-secondary)] hover:bg-[var(--ll-muted)] hover:text-[var(--ll-text)]"
                    >
                        ← Soal
                    </Link>
                    <div className="min-w-0">
                        <h1 className="truncate text-[15px] font-semibold tracking-tight">
                            {challenge.title}
                        </h1>
                        <p className="hidden text-[12px] text-[var(--ll-text-secondary)] sm:block">
                            {challenge.topic} · {formatDifficulty(challenge.difficulty)} · v
                            {challenge.version} · {challenge.hiddenTestCount} hidden case
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5">
                    <span
                        aria-live="polite"
                        className={`hidden text-[12px] md:inline ${
                            saveState === 'conflict' || saveState === 'offline'
                                ? 'text-[var(--ll-warning)]'
                                : 'text-[var(--ll-text-secondary)]'
                        }`}
                    >
                        {saveStatusLabel}
                    </span>

                    <button
                        ref={runButtonRef}
                        type="button"
                        disabled={isExecuting}
                        onClick={() => void handleExecute('run')}
                        className="rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3.5 py-1.5 text-[13px] font-medium text-[var(--ll-text)] hover:bg-[var(--ll-muted)] disabled:opacity-50"
                        title="Jalankan test case publik (Ctrl+Enter)"
                    >
                        {isExecuting && lastActionMode === 'run' ? 'Menjalankan...' : 'Run code'}
                    </button>

                    <button
                        type="button"
                        disabled={isExecuting}
                        onClick={() => void handleExecute('submit')}
                        className="rounded-md bg-[var(--ll-primary)] px-4 py-1.5 text-[13px] font-medium text-[var(--ll-primary-fg)] hover:bg-black disabled:opacity-50"
                    >
                        {isExecuting && lastActionMode === 'submit' ? 'Menilai...' : 'Submit'}
                    </button>
                </div>
            </header>

            {/* Mobile workspace tabs */}
            <div className="flex border-b border-[var(--ll-border)] bg-[var(--ll-surface)] lg:hidden">
                {(['description', 'code', 'output'] as const).map((tab) => (
                    <button
                        key={tab}
                        type="button"
                        onClick={() => setMobileTab(tab)}
                        className={`flex-1 py-2.5 text-[13px] font-medium ${
                            mobileTab === tab
                                ? 'border-b-2 border-[var(--ll-primary)] text-[var(--ll-text)]'
                                : 'text-[var(--ll-text-secondary)]'
                        }`}
                    >
                        {tab === 'description' ? 'Deskripsi' : tab === 'code' ? 'Kode' : 'Output'}
                    </button>
                ))}
            </div>

            {saveState === 'conflict' && conflictPayload && (
                <div
                    role="alert"
                    className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ll-border)] bg-[var(--ll-muted)] px-4 py-2 text-[13px]"
                >
                    <span className="text-[var(--ll-warning)]">
                        Draft di server berubah (revisi {conflictPayload.latestRevision}). Pilih aksi
                        agar perubahan tidak saling menimpa.
                    </span>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                setSource(conflictPayload.latestSource);
                                setRevision(conflictPayload.latestRevision);
                                setConflictPayload(null);
                                setSaveState('saved');
                                dirtyRef.current = false;
                            }}
                            className="rounded border border-[var(--ll-outline)] px-2.5 py-1 text-[12px] font-medium"
                        >
                            Muat revisi server
                        </button>
                        <button
                            type="button"
                            onClick={() => void persistDraft(source, conflictPayload.latestRevision)}
                            className="rounded bg-[var(--ll-primary)] px-2.5 py-1 text-[12px] font-medium text-white"
                        >
                            Simpan versi saya
                        </button>
                    </div>
                </div>
            )}

            {/* Main resizable split workspace */}
            <div ref={containerRef} className="flex min-h-0 flex-1 overflow-hidden">
                {/* Left panel: Problem description / submissions / notes */}
                <section
                    aria-label="Detail soal"
                    style={{ '--split-width': `${splitPercent}%` } as CSSProperties}
                    className={`min-h-0 flex-col border-r border-[var(--ll-border)] bg-[var(--ll-surface)] lg:w-[var(--split-width)] ${
                        mobileTab === 'description' ? 'flex w-full' : 'hidden'
                    } lg:flex`}
                >
                    <div className="flex shrink-0 items-center justify-between border-b border-[var(--ll-border)] px-4">
                        <div className="flex gap-4">
                            {(['description', 'submissions', 'notes'] as const).map((tab) => (
                                <button
                                    key={tab}
                                    type="button"
                                    onClick={() => setLeftTab(tab)}
                                    className={`border-b-2 py-2.5 text-[13px] font-medium ${
                                        leftTab === tab
                                            ? 'border-[var(--ll-primary)] text-[var(--ll-text)]'
                                            : 'border-transparent text-[var(--ll-text-secondary)] hover:text-[var(--ll-text)]'
                                    }`}
                                >
                                    {tab === 'description'
                                        ? 'Deskripsi'
                                        : tab === 'submissions'
                                          ? `Percobaan (${submissions.length})`
                                          : 'Catatan'}
                                </button>
                            ))}
                        </div>
                        <button
                            type="button"
                            onClick={() => void handleSaveNote(!bookmarked)}
                            aria-pressed={bookmarked}
                            className="text-[12px] text-[var(--ll-text-secondary)] hover:text-[var(--ll-text)]"
                        >
                            {bookmarked ? 'Ditandai ★' : 'Tandai ☆'}
                        </button>
                    </div>

                    <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 text-[14px] leading-[1.6]">
                        {leftTab === 'description' && (
                            <div className="space-y-6">
                                <div className="flex flex-wrap items-center gap-3 text-[12px] text-[var(--ll-text-secondary)]">
                                    <span>Kontrak:</span>
                                    <code className="rounded bg-[var(--ll-muted)] px-2 py-0.5 font-mono text-[12px] text-[var(--ll-text)]">
                                        {challenge.functionSignature}
                                    </code>
                                    {challenge.isSolved && (
                                        <span className="font-medium text-[var(--ll-success)]">
                                            ✓ Sudah selesai
                                        </span>
                                    )}
                                </div>

                                <div className="space-y-3 whitespace-pre-line text-[var(--ll-text)]">
                                    {challenge.statement}
                                </div>

                                <div>
                                    <h2 className="text-[13px] font-semibold">Contoh</h2>
                                    <div className="mt-2.5 space-y-3">
                                        {challenge.examples.map((ex, idx) => (
                                            <div
                                                key={idx}
                                                className="rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] p-3.5 text-[13px]"
                                            >
                                                <p>
                                                    <span className="text-[var(--ll-text-secondary)]">
                                                        Input:{' '}
                                                    </span>
                                                    <code className="font-mono">{ex.input}</code>
                                                </p>
                                                <p className="mt-1">
                                                    <span className="text-[var(--ll-text-secondary)]">
                                                        Output:{' '}
                                                    </span>
                                                    <code className="font-mono">{ex.output}</code>
                                                </p>
                                                {ex.explanation && (
                                                    <p className="mt-1.5 text-[12px] text-[var(--ll-text-secondary)]">
                                                        {ex.explanation}
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <h2 className="text-[13px] font-semibold">Batasan</h2>
                                    <p className="mt-1.5 text-[13px] text-[var(--ll-text-secondary)]">
                                        {challenge.constraints}
                                    </p>
                                </div>

                                {/* Progressive Hints */}
                                {initialHints.total > 0 && (
                                    <div className="border-t border-[var(--ll-border)] pt-5">
                                        <div className="flex items-center justify-between">
                                            <h2 className="text-[13px] font-semibold">
                                                Hint bertahap ({unlockedHints.length}/{initialHints.total})
                                            </h2>
                                            {unlockedHints.length < initialHints.total && (
                                                <button
                                                    type="button"
                                                    disabled={hintLoading}
                                                    onClick={() => void handleUnlockNextHint()}
                                                    className="rounded-md border border-[var(--ll-outline)] px-3 py-1 text-[12px] font-medium hover:bg-[var(--ll-muted)] disabled:opacity-50"
                                                >
                                                    {hintLoading
                                                        ? 'Membuka...'
                                                        : `Buka hint ${unlockedHints.length + 1}`}
                                                </button>
                                            )}
                                        </div>

                                        {unlockedHints.length > 0 && (
                                            <div className="mt-3 space-y-2.5">
                                                {unlockedHints.map((hint) => (
                                                    <div
                                                        key={hint.level}
                                                        className="rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] p-3 text-[13px]"
                                                    >
                                                        <p className="font-medium">
                                                            Level {hint.level}: {hint.title}
                                                        </p>
                                                        <p className="mt-1 text-[var(--ll-text-secondary)]">
                                                            {hint.body}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Editorial reveal */}
                                <div className="border-t border-[var(--ll-border)] pt-5">
                                    <h2 className="text-[13px] font-semibold">Editorial & referensi</h2>
                                    {editorial ? (
                                        <div className="mt-3 space-y-3 rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] p-4 text-[13px]">
                                            <p>{editorial.summary}</p>
                                            <p className="text-[var(--ll-text-secondary)]">
                                                <strong className="text-[var(--ll-text)]">Kompleksitas:</strong>{' '}
                                                {editorial.complexity}
                                            </p>
                                            <p className="text-[var(--ll-text-secondary)]">
                                                <strong className="text-[var(--ll-text)]">Jebakan umum:</strong>{' '}
                                                {editorial.pitfalls}
                                            </p>
                                            <pre className="overflow-x-auto rounded-md bg-[var(--ll-editor-canvas)] p-3 font-mono text-[12px] text-[var(--ll-editor-text)]">
                                                {editorial.reference_code}
                                            </pre>
                                        </div>
                                    ) : confirmEditorial ? (
                                        <div className="mt-2.5 rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-muted)] p-3.5 text-[13px]">
                                            <p>
                                                Membuka editorial sebelum soal lolos akan mengecualikan
                                                percobaan pertama ini dari hitungan selesai mandiri.
                                            </p>
                                            <div className="mt-3 flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => void handleRevealEditorial()}
                                                    className="rounded-md bg-[var(--ll-primary)] px-3 py-1.5 text-[12px] font-medium text-white"
                                                >
                                                    Tetap buka editorial
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setConfirmEditorial(false)}
                                                    className="rounded-md border border-[var(--ll-outline)] px-3 py-1.5 text-[12px]"
                                                >
                                                    Batal
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => setConfirmEditorial(true)}
                                            className="mt-2 text-[13px] text-[var(--ll-text-secondary)] underline underline-offset-4 hover:text-[var(--ll-text)]"
                                        >
                                            Buka pembahasan & solusi referensi
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {leftTab === 'submissions' && (
                            <div>
                                {submissions.length === 0 ? (
                                    <p className="text-[13px] text-[var(--ll-text-secondary)]">
                                        Belum ada riwayat Run atau Submit pada versi soal ini.
                                    </p>
                                ) : (
                                    <ul className="divide-y divide-[var(--ll-border)]">
                                        {submissions.map((sub) => {
                                            const meta = formatSubmissionStatus(sub.status);
                                            const toneClass =
                                                meta.tone === 'success'
                                                    ? 'text-[var(--ll-success)]'
                                                    : meta.tone === 'error'
                                                      ? 'text-[var(--ll-error)]'
                                                      : meta.tone === 'warning'
                                                        ? 'text-[var(--ll-warning)]'
                                                        : 'text-[var(--ll-text-secondary)]';
                                            return (
                                                <li
                                                    key={sub.id}
                                                    className="flex items-center justify-between py-3 text-[13px]"
                                                >
                                                    <div>
                                                        <p className={`font-medium ${toneClass}`}>
                                                            {meta.label}
                                                        </p>
                                                        <p className="text-[12px] text-[var(--ll-text-secondary)]">
                                                            {sub.mode === 'submit' ? 'Submit' : 'Run'} ·{' '}
                                                            {sub.passed_count}/{sub.total_count} kasus ·{' '}
                                                            {sub.created_label}
                                                        </p>
                                                    </div>
                                                    {sub.runtime_ms !== null && (
                                                        <span className="font-mono text-[12px] text-[var(--ll-text-secondary)]">
                                                            {sub.runtime_ms} ms
                                                        </span>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}
                            </div>
                        )}

                        {leftTab === 'notes' && (
                            <div className="space-y-3">
                                <label htmlFor="challenge-notes" className="block text-[13px] font-medium">
                                    Catatan pendekatan & kesalahan
                                </label>
                                <textarea
                                    id="challenge-notes"
                                    rows={10}
                                    value={noteContent}
                                    onChange={(e) => setNoteContent(e.target.value)}
                                    placeholder="Catat pendekatan, edge case yang terlewat, atau kompleksitas waktu..."
                                    className="w-full rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] p-3 text-[13px]"
                                />
                                <div className="flex items-center justify-between">
                                    <span className="text-[12px] text-[var(--ll-text-secondary)]">
                                        {noteStatus ?? 'Catatan hanya terlihat oleh akun kamu.'}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => void handleSaveNote()}
                                        className="rounded-md bg-[var(--ll-primary)] px-3.5 py-1.5 text-[13px] font-medium text-white hover:bg-black"
                                    >
                                        Simpan catatan
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                {/* Resizer handle (desktop only, keyboard accessible) */}
                <div
                    role="separator"
                    tabIndex={0}
                    aria-orientation="vertical"
                    aria-label="Ubah lebar panel soal dan editor"
                    aria-valuenow={Math.round(splitPercent)}
                    aria-valuemin={28}
                    aria-valuemax={62}
                    onMouseDown={startResize}
                    onKeyDown={(e) => {
                        if (e.key === 'ArrowLeft') setSplitPercent((p) => Math.max(28, p - 2));
                        if (e.key === 'ArrowRight') setSplitPercent((p) => Math.min(62, p + 2));
                    }}
                    className="hidden w-1.5 shrink-0 cursor-col-resize bg-[var(--ll-border)] hover:bg-[var(--ll-outline)] lg:block"
                />

                {/* Right panel: Dark code editor + console */}
                <section
                    aria-label="Editor kode dan konsol"
                    className={`min-h-0 flex-1 flex-col bg-[var(--ll-editor-canvas)] text-[var(--ll-editor-text)] ${
                        mobileTab === 'description' ? 'hidden lg:flex' : 'flex'
                    }`}
                >
                    {/* Editor toolbar */}
                    <div
                        className={`flex shrink-0 items-center justify-between border-b border-[var(--ll-editor-border)] bg-[var(--ll-editor-surface)] px-4 py-2 text-[12px] text-[var(--ll-editor-secondary)] ${
                            mobileTab === 'output' ? 'hidden lg:flex' : 'flex'
                        }`}
                    >
                        <div className="flex items-center gap-3">
                            <span className="font-mono text-[var(--ll-editor-text)]">
                                {template.filename}
                            </span>
                            <span>JavaScript ({template.pinnedRuntime})</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="hidden sm:inline">Ctrl+Enter Run · Esc keluar editor</span>
                            <button
                                type="button"
                                onClick={() =>
                                    setEditorFontSize((s) => (s === 14 ? 16 : s === 16 ? 13 : 14))
                                }
                                className="rounded border border-[var(--ll-editor-border)] px-2 py-0.5 hover:text-[var(--ll-editor-text)]"
                            >
                                {editorFontSize}px
                            </button>
                            {confirmReset ? (
                                <span className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            handleSourceChange(template.starterCode);
                                            setConfirmReset(false);
                                        }}
                                        className="text-[var(--ll-editor-error)] underline"
                                    >
                                        Ya, reset
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setConfirmReset(false)}
                                        className="underline"
                                    >
                                        Batal
                                    </button>
                                </span>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setConfirmReset(true)}
                                    className="hover:text-[var(--ll-editor-text)]"
                                >
                                    Reset kode
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Code textarea */}
                    <div
                        className={`min-h-0 flex-1 ${
                            mobileTab === 'output' ? 'hidden lg:block' : 'block'
                        }`}
                    >
                        <label htmlFor="code-editor" className="sr-only">
                            Editor kode {template.filename}
                        </label>
                        <textarea
                            id="code-editor"
                            value={source}
                            onChange={(e) => handleSourceChange(e.target.value)}
                            onKeyDown={handleEditorKeyDown}
                            spellCheck={false}
                            autoCapitalize="off"
                            autoComplete="off"
                            autoCorrect="off"
                            style={{ fontSize: `${editorFontSize}px` }}
                            className="h-full w-full resize-none bg-[var(--ll-editor-canvas)] p-4 font-mono leading-[1.6] text-[var(--ll-editor-text)] focus:outline-none"
                        />
                    </div>

                    {/* Lower output console */}
                    <div
                        className={`flex shrink-0 flex-col border-t border-[var(--ll-editor-border)] bg-[var(--ll-editor-surface)] ${
                            mobileTab === 'output'
                                ? 'min-h-0 flex-1'
                                : mobileTab === 'code'
                                  ? 'hidden lg:flex lg:h-[38%]'
                                  : 'h-[38%]'
                        }`}
                    >
                        <div className="flex shrink-0 items-center justify-between border-b border-[var(--ll-editor-border)] px-4">
                            <div className="flex gap-4">
                                <button
                                    type="button"
                                    onClick={() => setConsoleTab('tests')}
                                    className={`border-b-2 py-2 text-[12px] font-medium ${
                                        consoleTab === 'tests'
                                            ? 'border-[var(--ll-editor-text)] text-[var(--ll-editor-text)]'
                                            : 'border-transparent text-[var(--ll-editor-secondary)]'
                                    }`}
                                >
                                    Test case publik ({publicTests.length})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setConsoleTab('output')}
                                    className={`border-b-2 py-2 text-[12px] font-medium ${
                                        consoleTab === 'output'
                                            ? 'border-[var(--ll-editor-text)] text-[var(--ll-editor-text)]'
                                            : 'border-transparent text-[var(--ll-editor-secondary)]'
                                    }`}
                                >
                                    Output
                                </button>
                            </div>
                            {!runnerConfigured && (
                                <span className="text-[11px] text-[var(--ll-editor-warning)]">
                                    JUDGE0_URL belum diatur
                                </span>
                            )}
                        </div>

                        <div
                            aria-live="polite"
                            className="min-h-0 flex-1 overflow-y-auto p-4 text-[13px]"
                        >
                            {consoleTab === 'tests' ? (
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2 text-[12px]">
                                        <input
                                            id="toggle-custom-input"
                                            type="checkbox"
                                            checked={useCustomInput}
                                            onChange={(e) => setUseCustomInput(e.target.checked)}
                                        />
                                        <label
                                            htmlFor="toggle-custom-input"
                                            className="text-[var(--ll-editor-secondary)]"
                                        >
                                            Gunakan custom input JSON saat Run
                                        </label>
                                    </div>

                                    {useCustomInput ? (
                                        <div>
                                            <label
                                                htmlFor="custom-input-json"
                                                className="block text-[12px] text-[var(--ll-editor-secondary)]"
                                            >
                                                Argumen fungsi (array JSON):
                                            </label>
                                            <input
                                                id="custom-input-json"
                                                type="text"
                                                value={customInput}
                                                onChange={(e) => setCustomInput(e.target.value)}
                                                className="mt-1.5 w-full rounded border border-[var(--ll-editor-border)] bg-[var(--ll-editor-canvas)] px-3 py-2 font-mono text-[13px] text-[var(--ll-editor-text)]"
                                            />
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            {publicTests.map((tc) => (
                                                <div
                                                    key={tc.order}
                                                    className="rounded border border-[var(--ll-editor-border)] bg-[var(--ll-editor-canvas)] p-3 font-mono text-[12px]"
                                                >
                                                    <p className="text-[var(--ll-editor-secondary)]">
                                                        Kasus #{tc.order} ({tc.category})
                                                    </p>
                                                    <p className="mt-1">Input: {tc.input_json}</p>
                                                    <p className="mt-0.5 text-[var(--ll-editor-secondary)]">
                                                        Ekspektasi: {tc.expected_json}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {executionError && (
                                        <div className="rounded border border-[var(--ll-editor-border)] bg-[var(--ll-editor-muted)] p-3 text-[var(--ll-editor-warning)]">
                                            <p>{executionError}</p>
                                            <button
                                                type="button"
                                                onClick={() => void handleExecute(lastActionMode)}
                                                className="mt-2 rounded border border-[var(--ll-editor-border)] px-2.5 py-1 text-[12px] text-[var(--ll-editor-text)]"
                                            >
                                                Coba lagi
                                            </button>
                                        </div>
                                    )}

                                    {!activeExecution && !executionError && (
                                        <p className="text-[var(--ll-editor-secondary)]">
                                            Klik <strong>Run code</strong> untuk menguji test case publik,
                                            atau <strong>Submit</strong> untuk penilaian penuh termasuk
                                            hidden test case.
                                        </p>
                                    )}

                                    {activeExecution && activeStatusMeta && (
                                        <>
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <p
                                                    className={`font-medium ${
                                                        activeStatusMeta.tone === 'success'
                                                            ? 'text-[var(--ll-editor-success)]'
                                                            : activeStatusMeta.tone === 'error'
                                                              ? 'text-[var(--ll-editor-error)]'
                                                              : activeStatusMeta.tone === 'warning'
                                                                ? 'text-[var(--ll-editor-warning)]'
                                                                : 'text-[var(--ll-editor-text)]'
                                                    }`}
                                                >
                                                    {activeStatusMeta.label}
                                                    {activeExecution.totalCount > 0 && !isInfraFailure
                                                        ? ` — ${activeExecution.passedCount} dari ${activeExecution.totalCount} test case lolos`
                                                        : ''}
                                                </p>

                                                {isInfraFailure && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            void handleExecute(lastActionMode)
                                                        }
                                                        className="rounded border border-[var(--ll-editor-border)] px-3 py-1 text-[12px] text-[var(--ll-editor-text)]"
                                                    >
                                                        Coba lagi
                                                    </button>
                                                )}
                                            </div>

                                            {activeExecution.errorMessage && (
                                                <pre className="whitespace-pre-wrap rounded border border-[var(--ll-editor-border)] bg-[var(--ll-editor-canvas)] p-3 font-mono text-[12px] text-[var(--ll-editor-warning)]">
                                                    {activeExecution.errorMessage}
                                                </pre>
                                            )}

                                            {activeExecution.cases.length > 0 && (
                                                <div className="space-y-2">
                                                    {activeExecution.cases.map((c) => (
                                                        <div
                                                            key={c.id}
                                                            className="rounded border border-[var(--ll-editor-border)] bg-[var(--ll-editor-canvas)] p-3 font-mono text-[12px]"
                                                        >
                                                            <div className="flex items-center justify-between">
                                                                <span>
                                                                    Kasus #{c.order} (
                                                                    {c.visibility === 'hidden'
                                                                        ? `hidden · ${c.category}`
                                                                        : c.category}
                                                                    )
                                                                </span>
                                                                <span
                                                                    className={
                                                                        c.outcome === 'passed' ||
                                                                        c.outcome === 'executed'
                                                                            ? 'text-[var(--ll-editor-success)]'
                                                                            : 'text-[var(--ll-editor-error)]'
                                                                    }
                                                                >
                                                                    {c.outcome}
                                                                </span>
                                                            </div>
                                                            {c.visibility === 'public' && (
                                                                <div className="mt-1.5 space-y-0.5 text-[var(--ll-editor-secondary)]">
                                                                    {c.expected !== null && (
                                                                        <p>Ekspektasi: {c.expected}</p>
                                                                    )}
                                                                    {c.actual !== null && (
                                                                        <p className="text-[var(--ll-editor-text)]">
                                                                            Output: {c.actual}
                                                                        </p>
                                                                    )}
                                                                    {c.stderr && (
                                                                        <p className="text-[var(--ll-editor-error)]">
                                                                            Error: {c.stderr}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
