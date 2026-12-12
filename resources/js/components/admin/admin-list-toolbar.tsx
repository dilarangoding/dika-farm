import { Search } from 'lucide-react';
import type { ReactNode } from 'react';
import { Chip } from '@/components/ui/chip';
import { Input } from '@/components/ui/input';

export type AdminToolbarChip = { value: string; label: string; count?: number };

/**
 * Search field (300 px), filter chips with optional counts and an optional
 * trailing control (listing toolbars of Katalog bibit and Artikel). Mobile
 * (Admin Mobile · Katalog Bibit / Artikel): full-width search and one scrolling
 * chip row; the trailing control (the catalog's availability select) is not
 * drawn there and is hidden below `lg`.
 */
export function AdminListToolbar({
    searchLabel,
    query,
    onQueryChange,
    chips,
    selected,
    onSelect,
    chipsLabel,
    trailing,
}: {
    searchLabel: string;
    query: string;
    onQueryChange: (value: string) => void;
    chips: readonly AdminToolbarChip[];
    selected: string;
    onSelect: (value: string) => void;
    chipsLabel: string;
    trailing?: ReactNode;
}) {
    return (
        <div className="mt-4 flex flex-col gap-1 lg:mt-5 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-2 lg:gap-y-2">
            <div className="relative lg:mr-2 lg:w-75">
                <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-content"
                />
                <Input
                    type="search"
                    aria-label={searchLabel}
                    placeholder={searchLabel}
                    className="h-11 pl-12"
                    value={query}
                    onChange={(event) => onQueryChange(event.target.value)}
                />
            </div>
            <div
                role="group"
                aria-label={chipsLabel}
                className="-mx-4 flex gap-x-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0"
            >
                {chips.map((chip) => (
                    <Chip
                        key={chip.value}
                        selected={chip.value === selected}
                        onClick={() => onSelect(chip.value)}
                        className="shrink-0"
                    >
                        {chip.label}
                        {chip.count === undefined ? '' : ` · ${chip.count}`}
                    </Chip>
                ))}
            </div>
            {trailing ? (
                <div className="ml-auto max-lg:hidden">{trailing}</div>
            ) : null}
        </div>
    );
}
