import { Check, Search } from 'lucide-react';
import { useId, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export type SearchSelectOption = { value: string; label: string };

export type SearchSelectProps = {
    id: string;
    query: string;
    onQueryChange: (query: string) => void;
    /** Matches for the current query; the consumer does the searching. */
    options: readonly SearchSelectOption[];
    value?: string;
    onSelect: (option: SearchSelectOption) => void;
    placeholder?: string;
    emptyText?: string;
    disabled?: boolean;
};

/** Text field with a list of matches: arrows move, Enter picks, Escape closes. */
export function SearchSelect({
    id,
    query,
    onQueryChange,
    options,
    value,
    onSelect,
    placeholder,
    emptyText = 'Tidak ditemukan',
    disabled,
}: SearchSelectProps) {
    const listId = useId();
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);
    const expanded = open && !disabled && query.trim() !== '';

    const pick = (option: SearchSelectOption) => {
        onSelect(option);
        setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Escape') {
            setOpen(false);
        } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();

            if (!expanded) {
                setOpen(true);
            } else if (options.length > 0) {
                const step = event.key === 'ArrowDown' ? 1 : -1;
                setActive(
                    (current) =>
                        (current + step + options.length) % options.length,
                );
            }
        } else if (event.key === 'Enter' && expanded && options[active]) {
            event.preventDefault();
            pick(options[active]);
        }
    };

    return (
        <div className="relative">
            <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-content-muted"
            />
            <Input
                id={id}
                role="combobox"
                aria-expanded={expanded}
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={
                    expanded && options[active]
                        ? `${listId}-${active}`
                        : undefined
                }
                autoComplete="off"
                className="pl-12"
                placeholder={placeholder}
                disabled={disabled}
                value={query}
                onChange={(event) => {
                    onQueryChange(event.target.value);
                    setActive(0);
                    setOpen(true);
                }}
                onFocus={() => setOpen(true)}
                onBlur={() => setOpen(false)}
                onKeyDown={handleKeyDown}
            />
            <ul
                id={listId}
                role="listbox"
                hidden={!expanded}
                className="absolute inset-x-0 top-full z-20 mt-1.5 max-h-60 overflow-y-auto rounded-control border border-line bg-surface p-1.5 shadow-card"
            >
                {options.length === 0 ? (
                    <li className="px-3 py-2 text-body text-content-muted">
                        {emptyText}
                    </li>
                ) : (
                    options.map((option, index) => (
                        <li
                            key={option.value}
                            id={`${listId}-${index}`}
                            role="option"
                            aria-selected={option.value === value}
                            // Keeps focus in the field, so blur does not close the list before the click.
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => pick(option)}
                            onMouseEnter={() => setActive(index)}
                            className={cn(
                                'flex cursor-pointer items-center gap-3 rounded-thumb px-3 py-2.5 text-body text-content',
                                index === active && 'bg-surface-alt',
                                option.value === value && 'bg-surface-soft',
                            )}
                        >
                            <span className="min-w-0 flex-1">
                                {option.label}
                            </span>
                            {option.value === value ? (
                                <Check aria-hidden="true" />
                            ) : null}
                        </li>
                    ))
                )}
            </ul>
        </div>
    );
}
