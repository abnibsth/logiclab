import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & {
    size?: number;
};

function BaseIcon({ size = 16, className = 'shrink-0', children, ...props }: IconProps) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={className}
            {...props}
        >
            {children}
        </svg>
    );
}

export function IconCalendarCheck(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="M8 2v4" />
            <path d="M16 2v4" />
            <rect width="18" height="18" x="3" y="4" rx="2" />
            <path d="M3 10h18" />
            <path d="m9 16 2 2 4-4" />
        </BaseIcon>
    );
}

export function IconCode2(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="m18 16 4-4-4-4" />
            <path d="m6 8-4 4 4 4" />
            <path d="m14.5 4-5 16" />
        </BaseIcon>
    );
}

export function IconRoute(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <circle cx="6" cy="19" r="3" />
            <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
            <circle cx="18" cy="5" r="3" />
        </BaseIcon>
    );
}

export function IconTimer(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <line x1="10" x2="14" y1="2" y2="2" />
            <line x1="12" x2="15" y1="14" y2="11" />
            <circle cx="12" cy="14" r="8" />
        </BaseIcon>
    );
}

export function IconRotateCcw(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
        </BaseIcon>
    );
}

export function IconBarChart3(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="M3 3v16a2 2 0 0 0 2 2h16" />
            <path d="M18 17V9" />
            <path d="M13 17V5" />
            <path d="M8 17v-3" />
        </BaseIcon>
    );
}

export function IconShieldCheck(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
            <path d="m9 12 2 2 4-4" />
        </BaseIcon>
    );
}

export function IconActivity(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />
        </BaseIcon>
    );
}

export function IconSettings(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
            <circle cx="12" cy="12" r="3" />
        </BaseIcon>
    );
}

export function IconLogOut(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" x2="9" y1="12" y2="12" />
        </BaseIcon>
    );
}

export function IconPanelLeftClose(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <rect width="18" height="18" x="3" y="3" rx="2" />
            <path d="M9 3v18" />
            <path d="m16 15-3-3 3-3" />
        </BaseIcon>
    );
}

export function IconPanelLeftOpen(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <rect width="18" height="18" x="3" y="3" rx="2" />
            <path d="M9 3v18" />
            <path d="m14 9 3 3-3 3" />
        </BaseIcon>
    );
}

export function IconMenu(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <line x1="4" x2="20" y1="6" y2="6" />
            <line x1="4" x2="20" y1="12" y2="12" />
            <line x1="4" x2="20" y1="18" y2="18" />
        </BaseIcon>
    );
}

export function IconX(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
        </BaseIcon>
    );
}

export function IconSearch(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
        </BaseIcon>
    );
}

export function IconChevronDown(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="m6 9 6 6 6-6" />
        </BaseIcon>
    );
}

export function IconChevronLeft(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="m15 18-6-6 6-6" />
        </BaseIcon>
    );
}

export function IconChevronRight(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="m9 18 6-6-6-6" />
        </BaseIcon>
    );
}

export function IconArrowRight(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
        </BaseIcon>
    );
}

export function IconCheck(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="M20 6 9 17l-5-5" />
        </BaseIcon>
    );
}

export function IconCheckCircle2(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <circle cx="12" cy="12" r="10" />
            <path d="m9 12 2 2 4-4" />
        </BaseIcon>
    );
}

export function IconCircle(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <circle cx="12" cy="12" r="9.5" />
        </BaseIcon>
    );
}

export function IconCircleDot(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <circle cx="12" cy="12" r="9.5" />
            <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
        </BaseIcon>
    );
}

export function IconFileEdit(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="M12 20h9" />
            <path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z" />
        </BaseIcon>
    );
}

export function IconClock(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
        </BaseIcon>
    );
}

export function IconBookmark(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
        </BaseIcon>
    );
}

export function IconAlertCircle(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <circle cx="12" cy="12" r="10" />
            <line x1="12" x2="12" y1="8" y2="12" />
            <line x1="12" x2="12.01" y1="16" y2="16" />
        </BaseIcon>
    );
}

export function IconTarget(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="12" r="6" />
            <circle cx="12" cy="12" r="2" />
        </BaseIcon>
    );
}

export function IconTerminal(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <polyline points="4 17 10 11 4 5" />
            <line x1="12" x2="20" y1="19" y2="19" />
        </BaseIcon>
    );
}
