export interface SharedUser {
    id: number;
    name: string;
    email: string;
    role: string;
    timezone: string;
    target_role: string | null;
    preferred_language: string;
    daily_budget_minutes: number;
    onboarding_completed: boolean;
}

export interface SharedProps {
    name: string;
    status: string | null;
    authUser: SharedUser | null;
    runnerConfigured: boolean;
    [key: string]: unknown;
}

export function formatDifficulty(difficulty: string): string {
    switch (difficulty) {
        case 'beginner':
            return 'Dasar';
        case 'easy':
            return 'Mudah';
        case 'medium':
            return 'Menengah';
        case 'hard':
            return 'Sulit';
        default:
            return difficulty;
    }
}

export function formatSubmissionStatus(status: string): {
    label: string;
    tone: 'success' | 'error' | 'warning' | 'neutral';
} {
    switch (status) {
        case 'accepted':
            return { label: 'Lolos', tone: 'success' };
        case 'wrong_answer':
            return { label: 'Jawaban belum tepat', tone: 'error' };
        case 'compilation_error':
            return { label: 'Kesalahan sintaks', tone: 'error' };
        case 'runtime_error':
            return { label: 'Runtime error', tone: 'error' };
        case 'time_limit':
            return { label: 'Batas waktu terlampaui', tone: 'warning' };
        case 'memory_limit':
            return { label: 'Batas memori terlampaui', tone: 'warning' };
        case 'service_unavailable':
            return { label: 'Layanan eksekusi tidak tersedia', tone: 'warning' };
        case 'system_error':
            return { label: 'Gangguan layanan', tone: 'warning' };
        case 'queued':
            return { label: 'Antre', tone: 'neutral' };
        case 'running':
            return { label: 'Menjalankan', tone: 'neutral' };
        default:
            return { label: status, tone: 'neutral' };
    }
}

export function formatChallengeStatus(status: string): string {
    switch (status) {
        case 'solved':
            return 'Selesai';
        case 'reviewed':
            return 'Sudah diulang';
        case 'attempted':
            return 'Pernah dicoba';
        default:
            return 'Belum dicoba';
    }
}
