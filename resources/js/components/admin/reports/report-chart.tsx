import { useState } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import {
    chartScale,
    formatReportAmount,
} from '@/components/admin/reports/report-types';
import type { ReportSeriesPoint } from '@/components/admin/reports/report-types';
import { cn } from '@/lib/utils';

export function ReportChart({
    series,
}: {
    series: readonly ReportSeriesPoint[];
}) {
    const [active, setActive] = useState<number>();
    const { yMax, yStep } = chartScale(series);
    const tickCount = Math.round(yMax / yStep);
    const ticks = Array.from(
        { length: tickCount + 1 },
        (_, index) => (tickCount - index) * yStep,
    );
    const narrow = series.length > 7;

    return (
        <AdminCard
            aria-labelledby="report-chart-title"
            className="min-w-0 flex-1"
        >
            <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-start lg:justify-between">
                <div>
                    <h2
                        id="report-chart-title"
                        className="text-h3 text-content"
                    >
                        Pemasukan dan pengeluaran
                    </h2>
                    <p className="mt-1 text-caption text-content-muted">
                        Angka dalam juta rupiah (jt)
                    </p>
                </div>
                <ul className="flex gap-4 text-caption text-content-muted">
                    <li className="flex items-center gap-2">
                        <span
                            aria-hidden="true"
                            className="size-2.5 rounded-sm bg-leaf"
                        />
                        Pemasukan
                    </li>
                    <li className="flex items-center gap-2">
                        <span
                            aria-hidden="true"
                            className="size-2.5 rounded-sm bg-harvest"
                        />
                        Pengeluaran
                    </li>
                </ul>
            </div>
            <div className="mt-4 flex gap-2 lg:gap-3">
                <div
                    aria-hidden="true"
                    className="relative h-37.5 w-10 shrink-0 text-right text-caption text-content-muted lg:h-50"
                >
                    {ticks.map((tick, index) => (
                        <span
                            key={tick}
                            className="absolute right-0 -translate-y-1/2"
                            style={{ top: `${(index / tickCount) * 100}%` }}
                        >
                            {tick === 0
                                ? '0'
                                : `${(tick / 1_000_000).toLocaleString('id-ID')} jt`}
                        </span>
                    ))}
                </div>
                <div className="min-w-0 flex-1">
                    <div className="relative h-37.5 lg:h-50">
                        <div aria-hidden="true" className="absolute inset-0">
                            {ticks.map((tick, index) => (
                                <div
                                    key={tick}
                                    className={cn(
                                        'absolute inset-x-0 border-t',
                                        tick === 0
                                            ? 'border-muted'
                                            : 'border-line',
                                    )}
                                    style={{
                                        top: `${(index / tickCount) * 100}%`,
                                    }}
                                />
                            ))}
                        </div>
                        <div className="absolute inset-0 flex">
                            {series.map((group, index) => {
                                const barClass = cn(
                                    'rounded-t-sm',
                                    narrow ? 'w-2 lg:w-4' : 'w-3.5 lg:w-6',
                                );
                                const position =
                                    index === 0
                                        ? 'left-0'
                                        : index === series.length - 1
                                          ? 'right-0'
                                          : 'left-1/2 -translate-x-1/2';

                                return (
                                    <div
                                        key={group.from}
                                        role="img"
                                        tabIndex={0}
                                        aria-label={`${group.tooltip}: pemasukan ${formatReportAmount(group.income)}, pengeluaran ${formatReportAmount(group.expense)}`}
                                        onMouseEnter={() => setActive(index)}
                                        onFocus={() => setActive(index)}
                                        className="relative flex flex-1 items-end justify-center gap-0.5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-forest"
                                    >
                                        <div
                                            className={cn(barClass, 'bg-leaf')}
                                            style={{
                                                height: `${(group.income / yMax) * 100}%`,
                                            }}
                                        />
                                        <div
                                            className={cn(
                                                barClass,
                                                'bg-harvest',
                                            )}
                                            style={{
                                                height: `${(group.expense / yMax) * 100}%`,
                                            }}
                                        />
                                        {active === index ? (
                                            <div
                                                aria-hidden="true"
                                                className={cn(
                                                    'pointer-events-none absolute top-1 z-10 hidden w-52 rounded-control bg-content p-3 text-caption text-white shadow-card lg:block',
                                                    position,
                                                )}
                                            >
                                                <p className="font-semibold">
                                                    {group.tooltip}
                                                </p>
                                                <p className="mt-1.5 flex items-center justify-between gap-2">
                                                    <span className="flex items-center gap-2">
                                                        <span className="size-2 rounded-sm bg-white" />
                                                        Pemasukan
                                                    </span>
                                                    <span className="font-semibold">
                                                        {formatReportAmount(
                                                            group.income,
                                                        )}
                                                    </span>
                                                </p>
                                                <p className="mt-1 flex items-center justify-between gap-2">
                                                    <span className="flex items-center gap-2">
                                                        <span className="size-2 rounded-sm bg-harvest" />
                                                        Pengeluaran
                                                    </span>
                                                    <span className="font-semibold">
                                                        {formatReportAmount(
                                                            group.expense,
                                                        )}
                                                    </span>
                                                </p>
                                            </div>
                                        ) : null}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    <div
                        aria-hidden="true"
                        className="mt-3 flex text-caption text-content-muted"
                    >
                        {series.map((group) => (
                            <span
                                key={group.from}
                                className="flex-1 text-center"
                            >
                                {group.label}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </AdminCard>
    );
}
