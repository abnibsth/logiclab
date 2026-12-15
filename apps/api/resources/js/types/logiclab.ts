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

export function formatChallengeNumber(number: number): string {
    return String(number).padStart(2, '0');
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

export function formatTargetRole(role: string | null): string {
    switch (role) {
        case 'backend_developer':
            return 'Backend Developer';
        case 'fullstack_developer':
            return 'Fullstack Developer';
        case 'frontend_developer':
            return 'Frontend Developer';
        case 'interview_prep':
            return 'Persiapan Interview';
        case 'student':
            return 'Mahasiswa & Dasar Logika';
        default:
            return 'Jalur Pemrograman Umum';
    }
}

export function formatIndonesianDate(isoDate: string): string {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
    if (!match) {
        return isoDate;
    }
    const year = Number(match[1]);
    const monthIndex = Number(match[2]) - 1;
    const day = Number(match[3]);
    const utcDate = new Date(Date.UTC(year, monthIndex, day));

    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    const dayName = days[utcDate.getUTCDay()] ?? '';
    const monthName = months[monthIndex] ?? '';
    return `${dayName}, ${day} ${monthName} ${year}`;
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
        case 'in_progress':
        case 'attempted':
            return 'Sedang dikerjakan';
        default:
            return 'Belum dicoba';
    }
}
