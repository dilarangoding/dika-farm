import { Calendar, Search } from 'lucide-react';
import { ResponsiveText } from '@/components/admin/responsive-text';
import { chipCount, monthOptions, statusChips } from '@/components/admin/transactions/history-content';
import type { StatusChip } from '@/components/admin/transactions/history-content';
import type { SampleTransaction } from '@/components/admin/sample-transactions';
import { Chip } from '@/components/ui/chip';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

/**
 * Search field (300 px), status chips with counts and the month select (208 px,
 * right). The month choice does not filter (see history-content.ts). Mobile
 * (Admin Mobile · Riwayat Transaksi.png): full-width search, one scrolling row
 * of chips ("Belum" for Belum Dibayar) and no month select: the final prints
 * the month as plain text above the list (see HistoryCards).
 */
export function HistoryToolbar({
    all,
    query,
    onQueryChange,
    chip,
    onChipChange,
    month,
    onMonthChange,
}: {
    all: readonly SampleTransaction[];
    query: string;
    onQueryChange: (value: string) => void;
    chip: StatusChip;
    onChipChange: (value: StatusChip) => void;
    month: string;
    onMonthChange: (value: string) => void;
}) {
    return (
        <div className="mt-4 flex flex-col gap-1 lg:mt-5 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-2 lg:gap-y-2">
            <div className="relative lg:mr-2 lg:w-75">
                <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-content" />
                <Input
                    type="search"
                    aria-label="Cari nama pembeli atau nomor WA"
                    placeholder="Cari nama pembeli atau nomor WA"
                    className="h-11 pl-12"
                    value={query}
                    onChange={(event) => onQueryChange(event.target.value)}
                />
            </div>
            <div role="group" aria-label="Status pembayaran" className="-mx-4 flex gap-x-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
                {statusChips.map((name) => (
                    <Chip key={name} selected={name === chip} onClick={() => onChipChange(name)} className="shrink-0">
                        {name === 'Belum Dibayar' ? <ResponsiveText mobile="Belum" desktop={name} /> : name} · {chipCount(all, name)}
                    </Chip>
                ))}
            </div>
            <Select
                aria-label="Bulan"
                className="ml-auto hidden h-11 w-52 lg:flex"
                icon={<Calendar aria-hidden="true" className="text-content" />}
                options={monthOptions}
                value={month}
                onValueChange={onMonthChange}
            />
        </div>
    );
}
