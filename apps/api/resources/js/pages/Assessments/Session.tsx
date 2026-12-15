import { Head, router } from '@inertiajs/react';
import { type KeyboardEvent, useCallback, useEffect, useRef, useState } from 'react';

import { IconBookmark, IconTimer } from '@/components/Icons';
import { apiJson } from '@/lib/csrf';
import { formatDifficulty, formatSubmissionStatus } from '@/types/logiclab';

interface PublicTest {
    order: number;
    input_json: string;
    expected_json: string;
    category: string;
}

interface ExampleItem {
    input: string;
    output: string;
    explanation?: string;
}

interface QuestionItem {
    order: number;
    versionId: number;
    slug: string;
    title: string;
    topic: string;
    difficulty: string;
    points: number;
    statement: string;
    constraints: string;
    examples: ExampleItem[];
    functionSignature: string;
    filename: string;
    starterCode: string;
    publicTests: PublicTest[];
    answer: {
        source: string;
        revision: number;
        markedForReview: boolean;
        submittedCount: number;
    };
}

interface ExecutionDetail {
    id: number;
    mode: string;
    status: string;
    passedCount: number;
    totalCount: number;
    errorMessage: string | null;
}

interface Props {
    session: {
        id: number;
        packTitle: string;
        roleLabel: string;
        status: string;
        startedAt: string;
        deadlineAt: string;
        serverNow: string;
        remainingSeconds: number;
    };
    questions: QuestionItem[];
}

function formatClock(totalSeconds: number): string {
    const safe = Math.max(0, totalSeconds);
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function AssessmentSessionPage({ session, questions }: Props) {
    const [activeIdx, setActiveIdx] = useState(0);
    const [answers, setAnswers] = useState<
        Record<
            number,
            {
                source: string;
                revision: number;
                markedForReview: boolean;
                submittedCount: number;
            }
        >
    >(() => {
        const init: Record<
            number,
            { source: string; revision: number; markedForReview: boolean; submittedCount: number }
        > = {};
        for (const q of questions) {
            init[q.versionId] = { ...q.answer };
        }
        return init;
    });

    const [remainingSec, setRemainingSec] = useState<number>(session.remainingSeconds);
    const [timerAnnouncement, setTimerAnnouncement] = useState<string>('');
    const [saveStatus, setSaveStatus] = useState<string>('Tersimpan');
    const [confirmFinish, setConfirmFinish] = useState(false);
    const [finishing, setFinishing] = useState(false);
    const [executing, setExecuting] = useState(false);
    const [lastExec, setLastExec] = useState<ExecutionDetail | null>(null);
    const [execMessage, setExecMessage] = useState<string | null>(null);

    const dirtyVersionRef = useRef<number | null>(null);
    const saveTimerRef = useRef<number | null>(null);
    const autoFinishedRef = useRef(false);

    const activeQuestion = questions[activeIdx];
    const activeAnswer = activeQuestion ? answers[activeQuestion.versionId] : null;

    const handleFinish = useCallback(async () => {
        if (finishing) return;
        setFinishing(true);
        const res = await apiJson<{ redirectUrl?: string }>(`/app/api/assessments/${session.id}/finish`, {
            method: 'POST',
        });
        router.visit(res.data.redirectUrl ?? `/app/results/${session.id}`);
    }, [finishing, session.id]);

    // Server-anchored countdown timer
    useEffect(() => {
        const deadlineMs = Date.now() + session.remainingSeconds * 1000;

        const interval = window.setInterval(() => {
            const left = Math.max(0, Math.ceil((deadlineMs - Date.now()) / 1000));
            setRemainingSec(left);

            if (left === 300) {
                setTimerAnnouncement('Sisa waktu 5 menit.');
            } else if (left === 60) {
                setTimerAnnouncement('Sisa waktu 1 menit.');
            } else if (left === 0 && !autoFinishedRef.current) {
                autoFinishedRef.current = true;
                setTimerAnnouncement('Waktu habis. Mengumpulkan jawaban tersimpan.');
                void handleFinish();
            }
        }, 1000);

        return () => window.clearInterval(interval);
    }, [handleFinish, session.remainingSeconds]);

    const persistAnswer = useCallback(
        async (versionId: number, source: string, revision: number, markedForReview: boolean) => {
            setSaveStatus('Menyimpan...');
            const res = await apiJson<{ revision?: number; code?: string; message?: string }>(
                `/app/api/assessments/${session.id}/answers/${versionId}`,
                {
                    method: 'PUT',
                    body: {
                        source,
                        expected_revision: revision,
                        marked_for_review: markedForReview,
                    },
                },
            );

            if (res.ok && res.data.revision !== undefined) {
                setAnswers((prev) => ({
                    ...prev,
                    [versionId]: {
                        ...prev[versionId],
                        revision: res.data.revision as number,
                        markedForReview,
                    },
                }));
                setSaveStatus('Tersimpan');
                dirtyVersionRef.current = null;
            } else if (res.data.code === 'assessment_closed') {
                setSaveStatus('Sesi ditutup');
                void handleFinish();
            } else {
                setSaveStatus('Gagal menyimpan');
            }
        },
        [handleFinish, session.id],
    );

    // 800ms autosave on active question
    useEffect(() => {
        if (!activeQuestion || !activeAnswer || dirtyVersionRef.current !== activeQuestion.versionId) {
            return;
        }
        if (saveTimerRef.current) {
            window.clearTimeout(saveTimerRef.current);
        }
        const vid = activeQuestion.versionId;
        saveTimerRef.current = window.setTimeout(() => {
            void persistAnswer(vid, activeAnswer.source, activeAnswer.revision, activeAnswer.markedForReview);
        }, 800);

        return () => {
            if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
        };
    }, [activeAnswer, activeQuestion, persistAnswer]);

    function updateSource(nextSource: string) {
        if (!activeQuestion) return;
        dirtyVersionRef.current = activeQuestion.versionId;
        setSaveStatus('Belum tersimpan');
        setAnswers((prev) => ({
            ...prev,
            [activeQuestion.versionId]: {
                ...prev[activeQuestion.versionId],
                source: nextSource,
            },
        }));
    }

    function toggleMark() {
        if (!activeQuestion || !activeAnswer) return;
        const nextMark = !activeAnswer.markedForReview;
        setAnswers((prev) => ({
            ...prev,
            [activeQuestion.versionId]: {
                ...prev[activeQuestion.versionId],
                markedForReview: nextMark,
            },
        }));
        void persistAnswer(activeQuestion.versionId, activeAnswer.source, activeAnswer.revision, nextMark);
    }

    async function handleExecute(mode: 'run' | 'submit') {
        if (!activeQuestion || !activeAnswer || executing) return;
        setExecuting(true);
        setExecMessage(null);

        const key = `assess:${session.id}:${activeQuestion.versionId}:${mode}:${Date.now()}`;
        const res = await apiJson<{
            submissionId?: number;
            status?: string;
            submittedCount?: number;
            message?: string;
        }>(`/app/api/assessments/${session.id}/submit/${activeQuestion.versionId}`, {
            method: 'POST',
            body: {
                source: activeAnswer.source,
                mode,
                idempotency_key: key,
            },
        });

        if (!res.ok || !res.data.submissionId) {
            setExecuting(false);
            setExecMessage(res.data.message ?? 'Gagal mengirim kode.');
            return;
        }

        if (res.data.submittedCount !== undefined) {
            setAnswers((prev) => ({
                ...prev,
                [activeQuestion.versionId]: {
                    ...prev[activeQuestion.versionId],
                    submittedCount: res.data.submittedCount as number,
                },
            }));
        }

        const subId = res.data.submissionId;
        const poll = async (attempt = 0) => {
            const pollRes = await apiJson<ExecutionDetail>(`/app/api/executions/${subId}`);
            if (!pollRes.ok) {
                setExecuting(false);
                setExecMessage('Gagal mengambil hasil eksekusi.');
                return;
            }
            setLastExec(pollRes.data);
            if ((pollRes.data.status === 'queued' || pollRes.data.status === 'running') && attempt < 40) {
                window.setTimeout(() => void poll(attempt + 1), 600);
            } else {
                setExecuting(false);
            }
        };
        window.setTimeout(() => void poll(0), 400);
    }

    function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
        if (e.key === 'Tab' && activeAnswer) {
            e.preventDefault();
            const el = e.currentTarget;
            const start = el.selectionStart;
            const end = el.selectionEnd;
            updateSource(`${activeAnswer.source.slice(0, start)}    ${activeAnswer.source.slice(end)}`);
            window.requestAnimationFrame(() => {
                el.selectionStart = start + 4;
                el.selectionEnd = start + 4;
            });
        }
    }

    if (!activeQuestion || !activeAnswer) {
        return null;
    }

    const lowTime = remainingSec <= 300;
    const statusMeta = lastExec ? formatSubmissionStatus(lastExec.status) : null;

    return (
        <div className="flex h-screen flex-col overflow-hidden bg-[var(--ll-canvas)] text-[var(--ll-text)]">
            <Head title={`${session.packTitle} — Simulasi`} />

            <span className="sr-only" aria-live="polite">
                {timerAnnouncement}
            </span>

            {/* Top bar */}
            <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-[var(--ll-border)] bg-[var(--ll-surface)] px-4">
                <div className="flex items-center gap-4">
                    <span className="text-[14px] font-semibold">{session.packTitle}</span>
                    <span className="hidden text-[12px] text-[var(--ll-text-secondary)] md:inline">
                        Hint & editorial nonaktif
                    </span>
                </div>

                <div className="flex items-center gap-4">
                    <span className="hidden text-[12px] text-[var(--ll-text-secondary)] sm:inline">{saveStatus}</span>

                    <div
                        className={`flex items-center gap-1.5 rounded-[6px] border px-3 py-1 font-mono text-[14px] font-semibold tabular-nums ${
                            lowTime
                                ? 'border-[var(--ll-warning)] text-[var(--ll-warning)]'
                                : 'border-[var(--ll-border)] text-[var(--ll-text)]'
                        }`}
                    >
                        <IconTimer size={15} />
                        <span>{formatClock(remainingSec)}</span>
                    </div>

                    {confirmFinish ? (
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setConfirmFinish(false)}
                                className="rounded-md border border-[var(--ll-outline)] px-2.5 py-1 text-[12px]"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                disabled={finishing}
                                onClick={() => void handleFinish()}
                                className="rounded-md bg-[var(--ll-primary)] px-3 py-1 text-[12px] font-medium text-white"
                            >
                                {finishing ? 'Menyelesaikan...' : 'Konfirmasi selesai'}
                            </button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setConfirmFinish(true)}
                            className="rounded-md border border-[var(--ll-outline)] px-3 py-1.5 text-[13px] font-medium hover:bg-[var(--ll-muted)]"
                        >
                            Selesai tes
                        </button>
                    )}
                </div>
            </header>

            {/* Question navigator */}
            <nav
                aria-label="Navigasi soal assessment"
                className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--ll-border)] bg-[var(--ll-canvas)] px-4 py-2"
            >
                <div className="flex flex-wrap items-center gap-2">
                    {questions.map((q, idx) => {
                        const ans = answers[q.versionId];
                        const stateLabel =
                            ans.submittedCount > 0
                                ? 'Terkumpul'
                                : ans.source.trim() !== q.starterCode.trim()
                                  ? 'Draft'
                                  : 'Belum';
                        return (
                            <button
                                key={q.versionId}
                                type="button"
                                onClick={() => {
                                    setActiveIdx(idx);
                                    setLastExec(null);
                                    setExecMessage(null);
                                }}
                                className={`flex items-center gap-2 rounded-md border px-3 py-1.5 text-[12px] ${
                                    idx === activeIdx
                                        ? 'border-[var(--ll-primary)] bg-[var(--ll-primary)] font-medium text-white'
                                        : 'border-[var(--ll-border)] bg-[var(--ll-surface)] text-[var(--ll-text)] hover:bg-[var(--ll-muted)]'
                                }`}
                            >
                                <span>
                                    {q.order}. {q.title}
                                </span>
                                <span className="opacity-75">
                                    ({stateLabel}
                                    {ans.markedForReview ? ' · ★' : ''})
                                </span>
                            </button>
                        );
                    })}
                </div>

                <button
                    type="button"
                    onClick={toggleMark}
                    aria-pressed={activeAnswer.markedForReview}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-[12px] font-medium transition-colors duration-150 ${
                        activeAnswer.markedForReview
                            ? 'border-[var(--ll-outline)] bg-[var(--ll-muted)] text-[var(--ll-text)]'
                            : 'border-[var(--ll-border)] bg-[var(--ll-surface)] text-[var(--ll-text-secondary)] hover:text-[var(--ll-text)]'
                    }`}
                >
                    <IconBookmark size={13} />
                    <span>{activeAnswer.markedForReview ? 'Ditandai untuk tinjau' : 'Tandai untuk tinjau'}</span>
                </button>
            </nav>

            {/* Split workspace */}
            <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-12">
                {/* Problem description */}
                <section className="min-h-0 overflow-y-auto border-r border-[var(--ll-border)] bg-[var(--ll-surface)] p-5 text-[14px] leading-[1.6] lg:col-span-5">
                    <p className="text-[12px] text-[var(--ll-text-secondary)]">
                        Soal {activeQuestion.order} dari {questions.length} ·{' '}
                        {formatDifficulty(activeQuestion.difficulty)} · {activeQuestion.points} poin
                    </p>
                    <h1 className="mt-1 text-[20px] font-semibold">{activeQuestion.title}</h1>
                    <p className="mt-2 text-[12px] text-[var(--ll-text-secondary)]">
                        Kontrak:{' '}
                        <code className="rounded bg-[var(--ll-muted)] px-1.5 py-0.5 font-mono text-[var(--ll-text)]">
                            {activeQuestion.functionSignature}
                        </code>
                    </p>

                    <div className="mt-4 whitespace-pre-line">{activeQuestion.statement}</div>

                    <div className="mt-5 space-y-2.5">
                        <h2 className="text-[13px] font-semibold">Contoh</h2>
                        {activeQuestion.examples.map((ex, i) => (
                            <div
                                key={i}
                                className="rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] p-3 font-mono text-[12px]"
                            >
                                <p>Input: {ex.input}</p>
                                <p className="mt-1">Output: {ex.output}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-5">
                        <h2 className="text-[13px] font-semibold">Batasan</h2>
                        <p className="mt-1 text-[13px] text-[var(--ll-text-secondary)]">{activeQuestion.constraints}</p>
                    </div>
                </section>

                {/* Dark editor + console */}
                <section className="flex min-h-0 flex-col bg-[var(--ll-editor-canvas)] text-[var(--ll-editor-text)] lg:col-span-7">
                    <div className="flex shrink-0 items-center justify-between border-b border-[var(--ll-editor-border)] bg-[var(--ll-editor-surface)] px-4 py-2 text-[12px]">
                        <span className="font-mono">{activeQuestion.filename}</span>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={executing}
                                onClick={() => void handleExecute('run')}
                                className="rounded border border-[var(--ll-editor-border)] px-3 py-1 text-[12px] text-[var(--ll-editor-text)] hover:bg-[var(--ll-editor-muted)] disabled:opacity-50"
                            >
                                Run publik
                            </button>
                            <button
                                type="button"
                                disabled={executing}
                                onClick={() => void handleExecute('submit')}
                                className="rounded bg-[var(--ll-editor-text)] px-3.5 py-1 text-[12px] font-medium text-[var(--ll-text)] hover:bg-white disabled:opacity-50"
                            >
                                {executing ? 'Menilai...' : 'Submit jawaban'}
                            </button>
                        </div>
                    </div>

                    <textarea
                        aria-label={`Editor ${activeQuestion.title}`}
                        value={activeAnswer.source}
                        onChange={(e) => updateSource(e.target.value)}
                        onKeyDown={handleKeyDown}
                        spellCheck={false}
                        className="min-h-0 flex-1 resize-none bg-[var(--ll-editor-canvas)] p-4 font-mono text-[14px] leading-[1.6] text-[var(--ll-editor-text)] focus:outline-none"
                    />

                    <div
                        aria-live="polite"
                        className="h-36 shrink-0 overflow-y-auto border-t border-[var(--ll-editor-border)] bg-[var(--ll-editor-surface)] p-4 text-[13px]"
                    >
                        {execMessage && <p className="text-[var(--ll-editor-warning)]">{execMessage}</p>}
                        {!lastExec && !execMessage && (
                            <p className="text-[var(--ll-editor-secondary)]">
                                Klik <strong>Run publik</strong> untuk cek cepat, atau <strong>Submit jawaban</strong>{' '}
                                agar solusi tercatat sebagai kandidat nilai terbaik sebelum waktu habis.
                            </p>
                        )}
                        {lastExec && statusMeta && (
                            <div className="space-y-1.5">
                                <p className="font-medium">
                                    {statusMeta.label}
                                    {lastExec.totalCount > 0 &&
                                    lastExec.status !== 'service_unavailable' &&
                                    lastExec.status !== 'system_error'
                                        ? ` (${lastExec.passedCount}/${lastExec.totalCount} test case)`
                                        : ''}
                                </p>
                                {(lastExec.status === 'service_unavailable' || lastExec.status === 'system_error') && (
                                    <p className="text-[12.5px] text-[var(--ll-editor-warning)]">
                                        Gangguan layanan eksekusi — jawaban kamu tetap tersimpan dan tidak dinilai
                                        sebagai jawaban salah.
                                    </p>
                                )}
                                {lastExec.errorMessage && (
                                    <pre className="whitespace-pre-wrap font-mono text-[12px] text-[var(--ll-editor-secondary)]">
                                        {lastExec.errorMessage}
                                    </pre>
                                )}
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}
