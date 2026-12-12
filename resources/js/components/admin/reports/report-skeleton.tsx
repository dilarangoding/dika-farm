/** Pulsing placeholder of the deferred `report` prop: stat cards, the chart with the recap, and the breakdown table. */
export function ReportSkeleton() {
    return (
        <div
            role="status"
            aria-label="Memuat laporan"
            className="mt-5 flex animate-pulse flex-col gap-4"
        >
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
                {Array.from({ length: 4 }, (_, index) => (
                    <div
                        key={index}
                        className="h-28 rounded-card bg-surface-soft lg:h-36"
                    />
                ))}
            </div>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                <div className="h-72 w-full min-w-0 flex-1 rounded-card bg-surface-soft" />
                <div className="h-72 w-full shrink-0 rounded-card bg-surface-soft lg:w-95" />
            </div>
            <div className="h-48 rounded-card bg-surface-soft max-lg:hidden" />
        </div>
    );
}
