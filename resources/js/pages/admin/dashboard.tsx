import { Deferred, Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { AdminMobileBrandBar } from '@/components/admin/admin-mobile-header';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { DashboardMobileSections } from '@/components/admin/dashboard/dashboard-mobile';
import { dashboardDestinations } from '@/components/admin/dashboard/dashboard-content';
import { DashboardSkeleton } from '@/components/admin/dashboard/dashboard-skeleton';
import {
    StockAttentionCard,
    TopSeedlingsCard,
} from '@/components/admin/dashboard/dashboard-side-cards';
import { DashboardStats } from '@/components/admin/dashboard/dashboard-stats';
import type {
    DashboardData,
    DashboardUnpaidRow,
} from '@/components/admin/dashboard/dashboard-types';
import { UnpaidCard } from '@/components/admin/dashboard/unpaid-card';
import { PaymentDialog } from '@/components/admin/transactions/payment-dialog';
import {
    businessToday,
    formatIsoMedium,
} from '@/components/admin/transactions/transaction-format';
import { LinkAction } from '@/components/public/link-action';
import { AdminLayout, initialsOf } from '@/layouts/admin-layout';

/**
 * Dashboard (route `admin.dashboard`, `/admin`), following Admin ·
 * Dashboard.png: greeting header with two actions, four StatCards, the "Belum
 * lunas" table and two side cards. `greetingName` arrives immediately; the
 * aggregates (`dashboard`) are a deferred prop, so a pulsing skeleton shows
 * until they load. "Tandai lunas" opens the payment dialog prefilled with the
 * outstanding amount. Below `lg` the page shows the mobile composition (Admin
 * Mobile · Ringkasan.png) from `DashboardMobileSections`; both share the same
 * props and dialog state.
 */
export default function Dashboard({
    greetingName,
    dashboard,
}: {
    greetingName: string;
    dashboard?: DashboardData;
}) {
    const [settling, setSettling] = useState<DashboardUnpaidRow>();
    const today = businessToday();
    const user = usePage().props.auth.user;
    const name = greetingName !== '' ? greetingName : (user?.name ?? '');

    return (
        <>
            <Head title="Dashboard" />
            <AdminMobileBrandBar
                accountName={name}
                accountInitials={initialsOf(name)}
            />
            <div className="mt-5 lg:hidden">
                <h1 className="text-title-mobile text-content">Halo, {name}</h1>
                <p className="mt-1 text-caption text-content-muted">
                    {dashboard
                        ? `Ringkasan ${dashboard.monthLabel}`
                        : 'Ringkasan bulan berjalan'}
                </p>
            </div>
            <AdminPageHeader
                title={`Selamat pagi, ${name}`}
                description={`${formatIsoMedium(today)} · ringkasan bulan berjalan`}
                actions={
                    <>
                        <LinkAction
                            href={dashboardDestinations.expenses}
                            variant="outline"
                        >
                            Catat pengeluaran
                        </LinkAction>
                        <LinkAction
                            href={dashboardDestinations.sales}
                            variant="primary"
                        >
                            Catat penjualan baru
                        </LinkAction>
                    </>
                }
            />
            <Deferred data="dashboard" fallback={<DashboardSkeleton />}>
                {dashboard ? (
                    <>
                        <DashboardMobileSections
                            dashboard={dashboard}
                            destinations={dashboardDestinations}
                            onMarkPaid={setSettling}
                        />
                        <div className="max-lg:hidden">
                            <DashboardStats metrics={dashboard.metrics} />
                        </div>
                        <div className="mt-6 flex flex-col items-start gap-4 max-lg:hidden lg:flex-row">
                            <UnpaidCard
                                transactions={dashboard.unpaid}
                                receivable={dashboard.metrics.receivable}
                                receivableCount={
                                    dashboard.metrics.receivableCount
                                }
                                transactionsHref={
                                    dashboardDestinations.transactions
                                }
                                onMarkPaid={setSettling}
                            />
                            <div className="flex w-full shrink-0 flex-col gap-4 lg:w-95">
                                <TopSeedlingsCard
                                    products={dashboard.topProducts}
                                />
                                <StockAttentionCard
                                    items={dashboard.stockAttention}
                                    catalogHref={dashboardDestinations.catalog}
                                />
                            </div>
                        </div>
                    </>
                ) : null}
            </Deferred>
            {settling ? (
                <PaymentDialog
                    key={settling.id}
                    transactionId={settling.id}
                    buyer={settling.buyer}
                    outstanding={settling.outstanding}
                    today={today}
                    onClose={() => setSettling(undefined)}
                />
            ) : null}
        </>
    );
}

Dashboard.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
