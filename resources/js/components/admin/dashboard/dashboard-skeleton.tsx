/** Pulsing placeholder of the deferred `dashboard` prop, shaped like the stat grid and the cards below it. */
export function DashboardSkeleton() {
    return (
        <div
            role="status"
            aria-label="Memuat ringkasan"
            className="mt-6 flex animate-pulse flex-col gap-4"
        >
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
                {Array.from({ length: 4 }, (_, index) => (
                    <div
                        key={index}
                        className="h-28 rounded-card bg-surface-soft lg:h-36"
                    />
                ))}
            </div>
            <div className="flex flex-col items-start gap-4 lg:flex-row">
                <div className="h-64 w-full min-w-0 flex-1 rounded-card bg-surface-soft" />
                <div className="flex w-full shrink-0 flex-col gap-4 lg:w-95">
                    <div className="h-40 rounded-card bg-surface-soft" />
                    <div className="h-32 rounded-card bg-surface-soft" />
                </div>
            </div>
        </div>
    );
}
