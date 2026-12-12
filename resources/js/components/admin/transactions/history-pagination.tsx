import { cn } from '@/lib/utils';

/**
 * "Menampilkan x dari y transaksi" and numbered page buttons (36 px squares,
 * current page Forest). Local presentation only. The mobile final shows the
 * count with "geser ke bawah untuk memuat" (infinite loading); no loading
 * mechanism is approved, so the same numbered pages are kept, centered below.
 */
export function HistoryPagination({
    shown,
    total,
    page,
    pageCount,
    onPageChange,
    unit = 'transaksi',
    navLabel = 'Halaman riwayat',
}: {
    shown: number;
    total: number;
    page: number;
    pageCount: number;
    onPageChange: (page: number) => void;
    /** Noun in "Menampilkan x dari y …". */
    unit?: string;
    navLabel?: string;
}) {
    return (
        <div className="mt-4 flex flex-col items-center gap-3 lg:flex-row lg:justify-between lg:gap-4">
            <p className="text-caption text-content-muted">
                Menampilkan {shown} dari {total} {unit}
            </p>
            {pageCount > 1 ? (
                <nav aria-label={navLabel}>
                    <ul className="flex flex-wrap justify-center gap-2">
                        {Array.from(
                            { length: pageCount },
                            (_, index) => index + 1,
                        ).map((number) => (
                            <li key={number}>
                                <button
                                    type="button"
                                    aria-current={
                                        number === page ? 'page' : undefined
                                    }
                                    aria-label={`Halaman ${number}`}
                                    onClick={() => onPageChange(number)}
                                    className={cn(
                                        'grid size-9 cursor-pointer place-items-center rounded-control border text-label focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest',
                                        number === page
                                            ? 'border-forest bg-primary text-white'
                                            : 'border-line bg-surface text-content',
                                    )}
                                >
                                    {number}
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>
            ) : null}
        </div>
    );
}
