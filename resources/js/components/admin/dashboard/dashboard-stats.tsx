import { Check, ChartNoAxesColumn, Download, Wallet } from 'lucide-react';
import { StatCard } from '@/components/admin/stat-card';
import { formatMonthChange } from '@/components/admin/dashboard/dashboard-types';
import type { DashboardMetrics } from '@/components/admin/dashboard/dashboard-types';
import { formatReportAmount } from '@/components/admin/reports/report-types';

/** Four StatCards in equal columns (266 px, 16 px gaps in the 1112 px content area). */
export function DashboardStats({ metrics }: { metrics: DashboardMetrics }) {
    return (
        <section
            aria-label="Ringkasan angka"
            className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4"
        >
            <StatCard
                label="Pemasukan bulan ini"
                value={formatReportAmount(metrics.omzet)}
                description={formatMonthChange(metrics.omzetChange)}
                icon={<Wallet className="size-5" />}
            />
            <StatCard
                label="Pengeluaran bulan ini"
                value={formatReportAmount(metrics.expenses)}
                description={formatMonthChange(metrics.expensesChange)}
                icon={<Download className="size-5" />}
            />
            <StatCard
                label="Selisih operasional"
                value={formatReportAmount(metrics.surplus)}
                description="Omzet dikurangi pengeluaran"
                icon={<ChartNoAxesColumn className="size-5" />}
            />
            <StatCard
                label="Transaksi tercatat"
                value={metrics.transactionCount.toLocaleString('id-ID')}
                description={`${metrics.receivableCount.toLocaleString('id-ID')} belum lunas`}
                icon={<Check className="size-5" />}
            />
        </section>
    );
}
