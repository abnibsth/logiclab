interface BrandLogoProps {
    size?: number;
    showWordmark?: boolean;
    className?: string;
}

export function BrandLogo({ size = 28, showWordmark = true, className = '' }: BrandLogoProps) {
    return (
        <span className={`inline-flex items-center gap-2.5 ${className}`.trim()}>
            <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true" className="shrink-0">
                <rect width="100" height="100" rx="22" fill="#111111" />
                <path d="M48 33H63L56 68H82L79.5 81H38.5L48 33Z" fill="#C8C8C4" />
                <path d="M26 20H41L34 55H60L57.5 68H16.5L26 20Z" fill="#FFFFFF" />
            </svg>
            {showWordmark && (
                <span className="truncate text-[15px] font-semibold tracking-[-0.025em] text-[var(--ll-text)]">
                    LogicLab
                </span>
            )}
        </span>
    );
}
