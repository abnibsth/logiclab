import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react';

import { IconCheck, IconChevronDown } from '@/components/Icons';

export interface SelectOption {
    value: string;
    label: string;
    meta?: string;
}

interface CustomSelectProps {
    label: string;
    value: string;
    options: SelectOption[];
    onChange: (value: string) => void;
    prefix?: string;
    className?: string;
    disabled?: boolean;
}

export function CustomSelect({
    label,
    value,
    options,
    onChange,
    prefix,
    className = '',
    disabled = false,
}: CustomSelectProps) {
    const [open, setOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(() =>
        Math.max(
            0,
            options.findIndex((option) => option.value === value),
        ),
    );
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const listboxId = useId();

    const selectedOption = options.find((option) => option.value === value) ?? options[0];
    const isFiltered = value !== '' && value !== 'recommended';

    useEffect(() => {
        if (!open) {
            return;
        }

        function handlePointerDown(event: MouseEvent) {
            if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        }

        document.addEventListener('mousedown', handlePointerDown);
        return () => document.removeEventListener('mousedown', handlePointerDown);
    }, [open]);

    function openMenu() {
        if (disabled) {
            return;
        }
        const activeIdx = options.findIndex((option) => option.value === value);
        setHighlightedIndex(activeIdx >= 0 ? activeIdx : 0);
        setOpen(true);
    }

    function selectIndex(index: number) {
        const option = options[index];
        if (!option) {
            return;
        }
        onChange(option.value);
        setOpen(false);
        triggerRef.current?.focus();
    }

    function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
        if (disabled) {
            return;
        }

        switch (event.key) {
            case 'ArrowDown':
                event.preventDefault();
                if (!open) {
                    openMenu();
                } else {
                    setHighlightedIndex((prev) => (prev + 1) % options.length);
                }
                break;
            case 'ArrowUp':
                event.preventDefault();
                if (!open) {
                    openMenu();
                } else {
                    setHighlightedIndex((prev) => (prev - 1 + options.length) % options.length);
                }
                break;
            case 'Home':
                if (open) {
                    event.preventDefault();
                    setHighlightedIndex(0);
                }
                break;
            case 'End':
                if (open) {
                    event.preventDefault();
                    setHighlightedIndex(options.length - 1);
                }
                break;
            case 'Enter':
            case ' ':
                event.preventDefault();
                if (!open) {
                    openMenu();
                } else {
                    selectIndex(highlightedIndex);
                }
                break;
            case 'Escape':
                if (open) {
                    event.preventDefault();
                    setOpen(false);
                }
                break;
            case 'Tab':
                if (open) {
                    setOpen(false);
                }
                break;
        }
    }

    return (
        <div ref={rootRef} className={`relative ${className}`}>
            <button
                ref={triggerRef}
                type="button"
                disabled={disabled}
                aria-label={label}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={listboxId}
                onClick={() => (open ? setOpen(false) : openMenu())}
                onKeyDown={handleTriggerKeyDown}
                className={`inline-flex h-9 w-full items-center justify-between gap-2 rounded-[6px] border px-3 text-[13px] transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${
                    open
                        ? 'border-[var(--ll-outline)] bg-[var(--ll-surface)] text-[var(--ll-text)]'
                        : isFiltered
                          ? 'border-[var(--ll-outline)] bg-[var(--ll-surface)] font-medium text-[var(--ll-text)]'
                          : 'border-[var(--ll-border)] bg-[var(--ll-surface)] text-[var(--ll-text)] hover:border-[var(--ll-outline)]'
                }`}
            >
                <span className="flex min-w-0 items-center gap-1.5 truncate">
                    {prefix && <span className="shrink-0 text-[var(--ll-text-secondary)]">{prefix}</span>}
                    <span className="truncate">{selectedOption?.label ?? ''}</span>
                </span>
                <IconChevronDown
                    size={14}
                    className={`shrink-0 text-[var(--ll-text-secondary)] transition-transform duration-150 ${
                        open ? 'rotate-180' : ''
                    }`}
                />
            </button>

            {open && (
                <ul
                    id={listboxId}
                    role="listbox"
                    aria-label={label}
                    className="absolute left-0 z-30 mt-1.5 max-h-72 min-w-full overflow-y-auto rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-1 shadow-[0_6px_20px_rgba(23,23,23,0.08)]"
                >
                    {options.map((option, index) => {
                        const isSelected = option.value === value;
                        const isHighlighted = index === highlightedIndex;

                        return (
                            <li
                                key={option.value || '__all__'}
                                role="option"
                                aria-selected={isSelected}
                                onMouseEnter={() => setHighlightedIndex(index)}
                                onMouseDown={(event) => {
                                    event.preventDefault();
                                    selectIndex(index);
                                }}
                                className={`flex cursor-pointer items-center justify-between gap-3 rounded-[5px] px-2.5 py-2 text-[13px] transition-colors duration-100 ${
                                    isHighlighted
                                        ? 'bg-[var(--ll-muted)] text-[var(--ll-text)]'
                                        : 'text-[var(--ll-text)]'
                                }`}
                            >
                                <span className="min-w-0 flex-1">
                                    <span className={`block truncate ${isSelected ? 'font-medium' : 'font-normal'}`}>
                                        {option.label}
                                    </span>
                                    {option.meta && (
                                        <span className="mt-0.5 block truncate text-[11px] text-[var(--ll-text-secondary)]">
                                            {option.meta}
                                        </span>
                                    )}
                                </span>
                                {isSelected && <IconCheck size={14} className="shrink-0 text-[var(--ll-text)]" />}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
