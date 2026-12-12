import { Check, ChartNoAxesColumn, Download, Wallet } from 'lucide-react';
import { StatCard } from '@/components/admin/stat-card';
import { dashboardStats } from '@/components/admin/dashboard/dashboard-content';

const icons = {
    income: <Wallet className="size-5" />,
    expense: <Download className="size-5" />,
    profit: <ChartNoAxesColumn className="size-5" />,
    count: <Check className="size-5" />,
} as const;

/** Four StatCards in equal columns (266 px, 16 px gaps in the 1112 px content area). */
export function DashboardStats() {
    return (
        <section aria-label="Ringkasan angka" className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {dashboardStats.map((stat) => (
                <StatCard key={stat.label} label={stat.label} value={stat.value} description={stat.description} icon={icons[stat.icon]} />
            ))}
        </section>
    );
}
