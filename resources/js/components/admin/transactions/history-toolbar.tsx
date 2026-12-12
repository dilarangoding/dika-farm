import { Calendar, Search } from 'lucide-react';
import { ResponsiveText } from '@/components/admin/responsive-text';
import {
    allMonths,
    statusChips,
} from '@/components/admin/transactions/history-content';
import type {
    HistoryStatus,
    MonthOption,
    TransactionCounts,
} from '@/components/admin/transactions/transaction-types';
import { Chip } from '@/components/ui/chip';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

/**
 * Search field (300 px), status chips with counts and the month select (208 px,
 * right). The filters are applied by the server; the counts follow the search
 * and the month. Mobile (Admin Mobile · Riwayat Transaksi.png): full-width
 * search, one scrolling row of chips ("Belum" for Belum Dibayar) and the month
 * select below (the final prints the month as plain text; here it is a working
 * filter).
 */
export function HistoryToolbar({
    query,
    onQueryChange,
    status,
    onStatusChange,
    counts,
    month,
    months,
    onMonthChange,
}: {
    query: string;
    onQueryChange: (value: string) => void;
    status: HistoryStatus;
    onStatusChange: (value: HistoryStatus) => void;
    counts: TransactionCounts;
    month: string;
    months: readonly MonthOption[];
    onMonthChange: (value: string) => void;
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
                    aria-label="Cari nama pembeli atau nomor WA"
                    placeholder="Cari nama pembeli atau nomor WA"
                    className="h-11 pl-12"
                    value={query}
                    onChange={(event) => onQueryChange(event.target.value)}
                />
            </div>
            <div
                role="group"
                aria-label="Status pembayaran"
                className="-mx-4 flex gap-x-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0"
            >
                {statusChips.map((chip) => (
                    <Chip
                        key={chip.value}
                        selected={chip.value === status}
                        onClick={() => onStatusChange(chip.value)}
                        className="shrink-0"
                    >
                        {chip.label === chip.mobileLabel ? (
                            chip.label
                        ) : (
                            <ResponsiveText
                                mobile={chip.mobileLabel}
                                desktop={chip.label}
                            />
                        )}{' '}
                        · {counts[chip.value]}
                    </Chip>
                ))}
            </div>
            <Select
                aria-label="Bulan"
                className="h-11 w-full lg:ml-auto lg:w-52"
                icon={<Calendar aria-hidden="true" className="text-content" />}
                options={[
                    { value: allMonths, label: 'Semua bulan' },
                    ...months,
                ]}
                value={month === '' ? allMonths : month}
                onValueChange={(value) =>
                    onMonthChange(value === allMonths ? '' : value)
                }
            />
        </div>
    );
}
