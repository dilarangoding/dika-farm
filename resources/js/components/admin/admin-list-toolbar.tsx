import { Search } from 'lucide-react';
import type { ReactNode } from 'react';
import { Chip } from '@/components/ui/chip';
import { Input } from '@/components/ui/input';

export type AdminToolbarChip = { value: string; label: string; count?: number };

/** Search field (300 px), filter chips with optional counts and an optional trailing control (listing toolbars of Katalog bibit and Artikel). */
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
        <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-2">
            <div className="relative mr-2 w-75">
                <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-content" />
                <Input type="search" aria-label={searchLabel} placeholder={searchLabel} className="h-11 pl-12" value={query} onChange={(event) => onQueryChange(event.target.value)} />
            </div>
            <div role="group" aria-label={chipsLabel} className="flex flex-wrap gap-x-2">
                {chips.map((chip) => (
                    <Chip key={chip.value} selected={chip.value === selected} onClick={() => onSelect(chip.value)}>
                        {chip.label}{chip.count === undefined ? '' : ` · ${chip.count}`}
                    </Chip>
                ))}
            </div>
            {trailing ? <div className="ml-auto">{trailing}</div> : null}
        </div>
    );
}
