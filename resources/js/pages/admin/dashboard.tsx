import { Head } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { AdminMobileBrandBar } from '@/components/admin/admin-mobile-header';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { DashboardMobileSections } from '@/components/admin/dashboard/dashboard-mobile';
import { dashboardDestinations, dashboardGreeting, dashboardMobile } from '@/components/admin/dashboard/dashboard-content';
import { StockAttentionCard, TopSeedlingsCard } from '@/components/admin/dashboard/dashboard-side-cards';
import { DashboardStats } from '@/components/admin/dashboard/dashboard-stats';
import { UnpaidCard } from '@/components/admin/dashboard/unpaid-card';
import { isUnpaid, sampleTransactions } from '@/components/admin/sample-transactions';
import type { SampleTransaction } from '@/components/admin/sample-transactions';
import { MarkPaidModal } from '@/components/admin/transactions/mark-paid-modal';
import { LinkAction } from '@/components/public/link-action';
import { adminAccountPlaceholder } from '@/config/admin-navigation';
import { AdminLayout } from '@/layouts/admin-layout';

const unpaidTransactions = sampleTransactions
    .filter(isUnpaid)
    .toSorted((a, b) => a.date.localeCompare(b.date));

/**
 * Dashboard (route `admin.dashboard`, `/admin`, local development preview
 * only), following Admin · Dashboard.png: greeting header with two actions,
 * four StatCards, the "Belum lunas" table and two side cards. No charts exist
 * in the final (the ranking bars are plain bars). Figures are temporary
 * presentation data; "Tandai lunas" opens the settlement overlay, which saves
 * nothing. Below `lg` the page shows the mobile composition (Admin Mobile ·
 * Ringkasan.png) from `DashboardMobileSections`; both share this page's
 * data and overlay state.
 */
export default function Dashboard() {
    const [settling, setSettling] = useState<SampleTransaction>();

    return (
        <>
            <Head title="Dashboard" />
            <AdminMobileBrandBar accountName={adminAccountPlaceholder.name} accountInitials={adminAccountPlaceholder.initials} />
            <div className="mt-5 lg:hidden">
                <h1 className="text-title-mobile text-content">Halo, {adminAccountPlaceholder.name}</h1>
                <p className="mt-1 text-caption text-content-muted">{dashboardMobile.period}</p>
            </div>
            <DashboardMobileSections unpaid={unpaidTransactions} destinations={dashboardDestinations} onMarkPaid={setSettling} />
            <AdminPageHeader
                title={`Selamat pagi, ${adminAccountPlaceholder.name}`}
                description={dashboardGreeting.description}
                actions={
                    <>
                        <LinkAction href={dashboardDestinations.expenses} variant="outline">Catat pengeluaran</LinkAction>
                        <LinkAction href={dashboardDestinations.sales} variant="primary">Catat penjualan baru</LinkAction>
                    </>
                }
            />
            <div className="max-lg:hidden"><DashboardStats /></div>
            <div className="mt-6 flex flex-col items-start gap-4 max-lg:hidden lg:flex-row">
                <UnpaidCard transactions={unpaidTransactions} transactionsHref={dashboardDestinations.transactions} onMarkPaid={setSettling} />
                <div className="flex w-full shrink-0 flex-col gap-4 lg:w-95">
                    <TopSeedlingsCard />
                    <StockAttentionCard catalogHref={dashboardDestinations.catalog} />
                </div>
            </div>
            <MarkPaidModal transaction={settling} onClose={() => setSettling(undefined)} />
        </>
    );
}

Dashboard.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
