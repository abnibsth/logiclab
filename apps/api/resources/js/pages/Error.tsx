import { Link } from '@inertiajs/react';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--ll-canvas)] px-6 text-[var(--ll-text)]">
            <main className="max-w-md space-y-4 text-center">
                <div className="flex items-center justify-center gap-4">
                    <span className="border-r border-[var(--ll-border)] pr-4 font-mono text-[20px] font-semibold">
                        {error.status}
                    </span>
                    <p className="text-[14px] text-[var(--ll-text-secondary)]">{error.message}</p>
                </div>
                <div>
                    <Link
                        href="/app"
                        className="inline-block rounded-md border border-[var(--ll-outline)] px-4 py-2 text-[13px] font-medium hover:bg-[var(--ll-muted)]"
                    >
                        Kembali ke LogicLab
                    </Link>
                </div>
            </main>
        </div>
    );
}
