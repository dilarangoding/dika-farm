import {
    BookOpen,
    ChartNoAxesColumn,
    Download,
    ImageIcon,
    LayoutDashboard,
    Plus,
    SlidersHorizontal,
    Sprout,
    Wallet,
} from 'lucide-react';
import { AdminCard } from '@/components/admin/admin-card';
import {
    AdminMobileActionBar,
    AdminMobileModuleHeader,
    AdminMobileTaskHeader,
} from '@/components/admin/admin-mobile-header';
import { ResponsiveText } from '@/components/admin/responsive-text';
import { Button } from '@/components/ui/button';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { AdminTable, AdminTd, AdminTh } from '@/components/admin/admin-table';
import { AdminTabNav } from '@/components/admin/admin-tab-nav';
import { AdminBottomNav } from '@/components/admin/admin-bottom-nav';
import { AdminSidebar } from '@/components/admin/admin-sidebar';
import type {
    AdminNavigationGroup,
    AdminNavigationItem,
} from '@/components/admin/navigation';
import { StatCard } from '@/components/admin/stat-card';
import { placeholderText } from '@/components/dev/fixtures';
import {
    Example,
    NavigationGuard,
    ShowcaseSection,
    ViewportFrame,
} from '@/components/dev/showcase-section';

const link = (name: string) => `/dev/components?fixture=${name}`;

export const sidebarGroups: AdminNavigationGroup[] = [
    {
        title: 'Ringkasan',
        items: [
            {
                label: 'Dashboard',
                href: link('dashboard'),
                icon: <LayoutDashboard />,
                active: true,
            },
        ],
    },
    {
        title: 'Buku kas usaha',
        items: [
            { label: 'Catat penjualan', href: link('catat'), icon: <Plus /> },
            {
                label: 'Riwayat transaksi',
                href: link('riwayat'),
                icon: <Wallet />,
            },
            {
                label: 'Pengeluaran',
                href: link('pengeluaran'),
                icon: <Download />,
            },
            {
                label: 'Laporan keuangan',
                href: link('laporan'),
                icon: <ChartNoAxesColumn />,
            },
        ],
    },
    {
        title: 'Konten website',
        items: [
            { label: 'Katalog bibit', href: link('katalog'), icon: <Sprout /> },
            { label: 'Artikel', href: link('artikel'), icon: <BookOpen /> },
            {
                label: 'Galeri & testimoni',
                href: link('galeri'),
                icon: <ImageIcon />,
            },
            {
                label: 'Pengaturan kontak',
                href: link('kontak'),
                icon: <SlidersHorizontal />,
            },
        ],
    },
];

const longGroups: AdminNavigationGroup[] = [
    ...sidebarGroups,
    {
        title: 'Grup tambahan (uji pengguliran)',
        items: Array.from({ length: 8 }, (_, index) => ({
            label: `Tujuan contoh ${index + 1} ${placeholderText.short}`,
            href: link(`extra-${index}`),
            icon: <Sprout />,
        })),
    },
];

export const bottomItems: AdminNavigationItem[] = [
    {
        label: 'Ringkasan',
        href: link('b-ringkasan'),
        icon: <LayoutDashboard />,
        active: true,
    },
    { label: 'Buku kas', href: link('b-kas'), icon: <Wallet /> },
    { label: 'Konten', href: link('b-konten'), icon: <Sprout /> },
    { label: 'Akun', href: link('b-akun'), icon: <SlidersHorizontal /> },
];

export function StatCardsFixture() {
    return (
        <div className="grid grid-cols-2 gap-3 p-3 lg:grid-cols-4 lg:gap-6">
            <StatCard
                label="Pemasukan bulan ini"
                value="Rp18.450.000"
                description="Contoh catatan pembanding"
                icon={<Wallet />}
            />
            <StatCard
                label="Pengeluaran bulan ini"
                value="Rp6.120.000"
                description="Contoh catatan lain"
                icon={<Download />}
            />
            <StatCard
                tone="highlight"
                label="Laba bersih"
                value="Rp12.330.000"
                description="Kartu sorot"
                icon={<ChartNoAxesColumn />}
            />
            <StatCard
                label="Belum dibayar"
                value="Rp9.250.000"
                icon={<Wallet />}
            />
            <StatCard
                label={placeholderText.long}
                value="Rp123.456.789.012.345"
                description={placeholderText.long}
                icon={<Wallet />}
                className="col-span-2"
            />
            <StatCard
                tone="highlight"
                label="Nilai tanpa spasi"
                value={placeholderText.unbroken}
                description={placeholderText.unbroken}
            />
        </div>
    );
}

export function SidebarFixture({
    groups = sidebarGroups,
    account = true,
}: {
    groups?: AdminNavigationGroup[];
    account?: boolean;
}) {
    return (
        <AdminSidebar
            className="h-full"
            groups={groups}
            tagline="Panel admin"
            accountName={account ? 'Nama Contoh' : undefined}
            accountRole="Peran contoh"
            accountInitials="NC"
            onLogout={() => undefined}
        />
    );
}

/** Fixture of the Phase 8 mobile headers (rendered inside a ViewportFrame: they exist below 1024 px only). */
export function AdminMobileHeadersFixture() {
    return (
        <div className="min-h-120 bg-surface-alt px-4">
            <AdminMobileModuleHeader
                title="Buku kas"
                action={{ label: '+ Catat', href: link('sales') }}
                tabs={
                    <AdminTabNav
                        label="Contoh"
                        items={[
                            {
                                label: 'Riwayat transaksi',
                                shortLabel: 'Riwayat',
                                href: link('tab-a'),
                                active: true,
                            },
                            {
                                label: 'Pengeluaran operasional',
                                shortLabel: 'Pengeluaran',
                                href: link('tab-b'),
                            },
                            {
                                label: 'Laporan keuangan',
                                shortLabel: 'Laporan',
                            },
                        ]}
                    />
                }
            />
            <AdminMobileTaskHeader
                title="Ubah bibit: Aren"
                backHref={link('back')}
                backLabel="Kembali"
                action={{
                    label: 'Hapus',
                    tone: 'danger',
                    onClick: () => undefined,
                }}
            />
            <p className="py-6 text-body text-content-muted">
                <ResponsiveText mobile="Teks mobile" desktop="Teks desktop" />
            </p>
            <AdminMobileActionBar>
                <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline">Batal</Button>
                    <Button disabled>Simpan</Button>
                </div>
            </AdminMobileActionBar>
        </div>
    );
}

export function AdminShowcase() {
    return (
        <ShowcaseSection
            id="c06"
            title="C-06 Administrative components"
            reference="components/admin/* · Komponen Admin.pdf · Navigasi Bawah · Admin Mobile.pdf · admin desktop/mobile finals. Navigation and account data below are placeholder fixtures (no user, no logout request)."
        >
            <Example
                title="AdminSidebar"
                notes="Width must be 248 px (Komponen Admin + finals; the grid note says 260 — conflict recorded). Check: logo block, section overlines, 48 px items, active = Light Leaf + Forest semibold, account card, logout icon (does nothing here). Frames of 560 px height: the nav area must scroll when content is taller (second frame with extra groups)."
                code={`<AdminSidebar groups={groups} tagline="Panel admin" accountName="…" accountInitials="NC" onLogout={…} />`}
            >
                <NavigationGuard>
                    <div className="flex flex-wrap gap-6">
                        <div className="h-[560px]">
                            <SidebarFixture />
                        </div>
                        <div className="h-[560px]">
                            <SidebarFixture groups={longGroups} />
                        </div>
                        <div className="h-[420px]">
                            <SidebarFixture account={false} />
                        </div>
                    </div>
                </NavigationGuard>
            </Example>
            <Example
                title="AdminBottomNav"
                notes="Active item = Light Leaf pill 56×32 behind the icon (design-system PDF; the finals show no pill — conflict). Check touch targets (≥ 44 px), label truncation at narrow widths and the bottom safe-area padding (device/simulator). Not fixed: placement is the future layout's job."
                code={`<AdminBottomNav items={[{ label: 'Ringkasan', href, icon: <LayoutDashboard />, active: true }]} />`}
            >
                <NavigationGuard>
                    <div className="flex flex-col gap-4">
                        {[360, 320, 240].map((width) => (
                            <div
                                key={width}
                                className="border border-dashed border-line"
                                style={{ width }}
                            >
                                <AdminBottomNav items={bottomItems} />
                            </div>
                        ))}
                        <div className="w-80 border border-dashed border-line">
                            <AdminBottomNav
                                items={[
                                    ...bottomItems,
                                    {
                                        label: 'Item kelima panjang',
                                        href: link('b5'),
                                        icon: <Plus />,
                                    },
                                ]}
                            />
                        </div>
                    </div>
                </NavigationGuard>
                <div className="mt-4">
                    <ViewportFrame
                        embedId="admin-nav"
                        height={300}
                        initialWidth={375}
                    />
                </div>
            </Example>
            <Example
                title="StatCard"
                notes="≥1024: 20 px padding, h1 value, 36 px icon tile; below: compact card without icon (mobile finals). Highlight = Forest fill. Check long labels/values/unbroken text wrapping and equal heights inside the grid. Frames show the real breakpoint behavior."
                code={`<StatCard label="…" value="Rp18.450.000" description="…" icon={<Wallet />} tone="highlight" />`}
            >
                <div className="rounded-control bg-surface-alt">
                    <StatCardsFixture />
                </div>
                <div className="mt-4">
                    <ViewportFrame
                        embedId="stat-cards"
                        height={640}
                        initialWidth={375}
                    />
                </div>
            </Example>
            <Example
                title="Admin mobile headers, action bar, ResponsiveText, AdminTabNav short labels (Phase 8)"
                notes="Below 1024 px only (the frame starts at 375 px): module header with title, text action and equal-width tabs (short labels), task header with back arrow and a red 'Hapus' action, sticky bottom action bar, and ResponsiveText (mobile/desktop wording). Items without href or onClick are shown unavailable. AdminPageHeader (desktop) is hidden below 1024 px."
                code={`<AdminMobileModuleHeader title="Buku kas" action={{ label: '+ Catat', href }} tabs={<AdminTabNav … />} />\n<AdminMobileTaskHeader title="Ubah bibit: Aren" backHref={…} backLabel="Kembali" action={{ label: 'Hapus', tone: 'danger', onClick }} />\n<AdminMobileActionBar>…</AdminMobileActionBar>`}
            >
                <ViewportFrame
                    embedId="admin-mobile-headers"
                    height={460}
                    initialWidth={375}
                />
            </Example>
            <Example
                title="AdminPageHeader, AdminCard, AdminTabNav, AdminTable (Phase 7A)"
                notes="Shared by the Dashboard, Catat Penjualan and Riwayat Transaksi pages (the header is desktop-only since Phase 8; below 1024 px each page has an AdminMobile*Header; AdminCard padding is 16 px below 1024 px). Header: caption/breadcrumb, Forest h1, muted description, actions on the right. Tabs are page links (second tab unavailable: no href). Table: semantic markup, right-aligned amounts, local horizontal scroll. Fixture data only."
                code={`<AdminPageHeader eyebrow="Buku kas usaha" title="Riwayat transaksi" actions={…} />\n<AdminTabNav label="Buku kas" items={[…]} />\n<AdminCard><AdminTable>…</AdminTable></AdminCard>`}
            >
                <NavigationGuard>
                    <div className="flex flex-col gap-4 rounded-control bg-surface-alt p-6">
                        <AdminPageHeader
                            eyebrow="Buku kas usaha"
                            title="Judul halaman contoh"
                            description="Deskripsi contoh (fixture)."
                        />
                        <AdminTabNav
                            label="Contoh"
                            items={[
                                {
                                    label: 'Aktif',
                                    href: link('tab-a'),
                                    active: true,
                                },
                                { label: 'Belum tersedia' },
                            ]}
                        />
                        <AdminCard className="p-6">
                            <AdminTable>
                                <thead>
                                    <tr>
                                        <AdminTh>Nama</AdminTh>
                                        <AdminTh align="right">Jumlah</AdminTh>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <AdminTd>Baris contoh 1</AdminTd>
                                        <AdminTd align="right">Rp0</AdminTd>
                                    </tr>
                                    <tr>
                                        <AdminTd>Baris contoh 2</AdminTd>
                                        <AdminTd align="right">Rp0</AdminTd>
                                    </tr>
                                </tbody>
                            </AdminTable>
                        </AdminCard>
                    </div>
                </NavigationGuard>
            </Example>
        </ShowcaseSection>
    );
}
