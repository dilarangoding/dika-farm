import { useState } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { ResponsiveText } from '@/components/admin/responsive-text';
import { formatReportAmount } from '@/components/admin/reports/report-fixtures';
import type { ReportData } from '@/components/admin/reports/report-fixtures';
import { cn } from '@/lib/utils';

/**
 * Clustered bar chart of the Laporan Keuangan finals, drawn with HTML/CSS (no
 * chart library): income (Leaf) and expense (Harvest) bars per group, Y ticks in
 * "jt", Line grid lines, a legend and a dark tooltip for the active group. The
 * active group is the one hovered or focused (initially the one shown in the
 * final). Bars are scaled by value / yMax. Each group is focusable and has a
 * text alternative; the table below the chart carries the same numbers.
 * Component state resets when the parent re-keys it on a period change.
 * Mobile (the Laporan Keuangan mobile finals): shorter title, subtitle and
 * axis labels (`mobile`), a 150 px plot, narrower bars and no tooltip (none is
 * drawn; the exact values stay in each group's text alternative).
 */
export function ReportChart({ chart, mobile }: { chart: ReportData['chart']; mobile: ReportData['mobile'] }) {
    const [active, setActive] = useState<number | undefined>(chart.defaultActive);
    const tickCount = Math.round(chart.yMax / chart.yStep);
    const ticks = Array.from({ length: tickCount + 1 }, (_, index) => (tickCount - index) * chart.yStep);
    const narrow = chart.groups.length > 7;

    return (
        <AdminCard aria-labelledby="report-chart-title" className="min-w-0 flex-1">
            <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-start lg:justify-between">
                <div>
                    <h2 id="report-chart-title" className="text-h3 text-content"><ResponsiveText mobile={mobile.chartTitle} desktop={chart.title} /></h2>
                    <p className="mt-1 text-caption text-content-muted"><ResponsiveText mobile={mobile.chartSubtitle} desktop={chart.subtitle} /></p>
                </div>
                <ul className="flex gap-4 text-caption text-content-muted">
                    <li className="flex items-center gap-2"><span aria-hidden="true" className="size-2.5 rounded-sm bg-leaf" />Pemasukan</li>
                    <li className="flex items-center gap-2"><span aria-hidden="true" className="size-2.5 rounded-sm bg-harvest" />Pengeluaran</li>
                </ul>
            </div>
            <div className="mt-4 flex gap-2 lg:gap-3">
                <div aria-hidden="true" className="relative h-37.5 w-10 shrink-0 lg:h-50 text-right text-caption text-content-muted">
                    {ticks.map((tick, index) => (
                        <span key={tick} className="absolute right-0 -translate-y-1/2" style={{ top: `${(index / tickCount) * 100}%` }}>
                            {tick === 0 ? '0' : `${tick / 1_000_000} jt`}
                        </span>
                    ))}
                </div>
                <div className="min-w-0 flex-1">
                    <div className="relative h-37.5 lg:h-50">
                        <div aria-hidden="true" className="absolute inset-0">
                            {ticks.map((tick, index) => (
                                <div
                                    key={tick}
                                    className={cn('absolute inset-x-0 border-t', tick === 0 ? 'border-muted' : 'border-line')}
                                    style={{ top: `${(index / tickCount) * 100}%` }}
                                />
                            ))}
                        </div>
                        <div className="absolute inset-0 flex">
                            {chart.groups.map((group, index) => {
                                const faded = chart.selectedIndex !== undefined && index !== chart.selectedIndex;
                                const barClass = cn('rounded-t-sm', narrow ? 'w-2 lg:w-4' : 'w-3.5 lg:w-6', faded && 'opacity-40');
                                const position = index === 0 ? 'left-0' : index === chart.groups.length - 1 ? 'right-0' : 'left-1/2 -translate-x-1/2';

                                return (
                                    <div
                                        key={group.label}
                                        role="img"
                                        tabIndex={0}
                                        aria-label={`${group.tooltipTitle}: pemasukan ${formatReportAmount(group.income)}, pengeluaran ${formatReportAmount(group.expense)}`}
                                        onMouseEnter={() => setActive(index)}
                                        onFocus={() => setActive(index)}
                                        className="relative flex flex-1 items-end justify-center gap-0.5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-forest"
                                    >
                                        <div className={cn(barClass, 'bg-leaf')} style={{ height: `${(group.income / chart.yMax) * 100}%` }} />
                                        <div className={cn(barClass, 'bg-harvest')} style={{ height: `${(group.expense / chart.yMax) * 100}%` }} />
                                        {active === index ? (
                                            <div aria-hidden="true" className={cn('pointer-events-none absolute top-1 z-10 hidden w-52 lg:block rounded-control bg-content p-3 text-caption text-white shadow-card', position)}>
                                                <p className="font-semibold">{group.tooltipTitle}</p>
                                                <p className="mt-1.5 flex items-center justify-between gap-2"><span className="flex items-center gap-2"><span className="size-2 rounded-sm bg-white" />Pemasukan</span><span className="font-semibold">{formatReportAmount(group.income)}</span></p>
                                                <p className="mt-1 flex items-center justify-between gap-2"><span className="flex items-center gap-2"><span className="size-2 rounded-sm bg-harvest" />Pengeluaran</span><span className="font-semibold">{formatReportAmount(group.expense)}</span></p>
                                            </div>
                                        ) : null}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    <div aria-hidden="true" className="mt-3 flex text-caption text-content-muted">
                        {chart.groups.map((group, index) => (
                            <span key={group.label} className="flex-1 text-center">
                                <ResponsiveText mobile={mobile.chartLabels[index] ?? group.label} desktop={group.label} />
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </AdminCard>
    );
}
