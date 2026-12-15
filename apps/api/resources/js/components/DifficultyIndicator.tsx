import { formatDifficulty } from '@/types/logiclab';

interface DifficultyIndicatorProps {
    difficulty: string;
    tone?: 'light' | 'dark';
}

export function DifficultyIndicator({ difficulty, tone = 'light' }: DifficultyIndicatorProps) {
    const level =
        difficulty === 'hard'
            ? 3
            : difficulty === 'medium'
              ? 2
              : difficulty === 'easy' || difficulty === 'beginner'
                ? 1
                : 1;

    const isBeginner = difficulty === 'beginner';

    const filledClass =
        tone === 'dark'
            ? isBeginner
                ? 'bg-[var(--ll-editor-secondary)]'
                : 'bg-[var(--ll-editor-text)]'
            : isBeginner
              ? 'bg-[var(--ll-text-secondary)]'
              : 'bg-[var(--ll-text)]';

    const emptyClass = tone === 'dark' ? 'bg-[var(--ll-editor-border)]' : 'bg-[var(--ll-border)]';
    const textClass =
        tone === 'dark'
            ? 'text-[var(--ll-editor-secondary)]'
            : isBeginner
              ? 'text-[var(--ll-text-secondary)]'
              : 'text-[var(--ll-text)]';

    return (
        <span className={`inline-flex items-center gap-2 text-[13px] ${textClass}`}>
            <span aria-hidden="true" className="inline-flex items-end gap-[2px]">
                <span className={`h-[6px] w-[2.5px] rounded-[1px] ${level >= 1 ? filledClass : emptyClass}`} />
                <span className={`h-[9px] w-[2.5px] rounded-[1px] ${level >= 2 ? filledClass : emptyClass}`} />
                <span className={`h-[12px] w-[2.5px] rounded-[1px] ${level >= 3 ? filledClass : emptyClass}`} />
            </span>
            <span>{formatDifficulty(difficulty)}</span>
        </span>
    );
}
