import {
    Apple,
    ArrowLeft,
    ArrowRight,
    BookOpen,
    Calendar,
    ChartNoAxesColumn,
    Check,
    ChevronDown,
    Clock,
    Download,
    Funnel,
    ImageIcon,
    Info,
    LayoutDashboard,
    LogOut,
    MapPin,
    Menu,
    Pencil,
    Plus,
    Search,
    SlidersHorizontal,
    Sprout,
    Star,
    Store,
    Trash2,
    TreePine,
    Truck,
    Wallet,
    X,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { InstagramIcon, WhatsAppIcon } from '@/components/ui/brand-icons';
import {
    CssVarValue,
    Example,
    ShowcaseSection,
} from '@/components/dev/showcase-section';

const palette: [string, string][] = [
    ['forest-deep', 'Stats band, closing CTA, footer'],
    ['forest', 'Primary button, headings, active icon'],
    ['leaf', 'Overline, icons, decorative accents'],
    ['light-leaf', 'Soft panels, Tersedia/Lunas badge'],
    ['ink', 'Primary text'],
    ['muted', 'Secondary text, captions'],
    ['line', 'Input borders, dividers'],
    ['cream', 'Alternating section background'],
    ['harvest', 'Accent button on dark backgrounds'],
    ['harvest-light', 'Badge Terbatas / DP (background)'],
    ['harvest-ink', 'Badge Terbatas / DP (text)'],
    ['sky', 'Badge Masa Semai, info'],
    ['sky-light', 'Badge Masa Semai, info (background)'],
    ['clay', 'Habis, Belum Dibayar, error'],
    ['clay-light', 'Habis, Belum Dibayar (background)'],
    ['whatsapp', 'WhatsApp button only'],
];

const semantic = [
    'primary',
    'surface',
    'surface-alt',
    'surface-soft',
    'content',
    'content-muted',
    'error',
    'error-soft',
    'info',
    'info-soft',
];

const typeStyles: [string, string, string][] = [
    ['Display Desktop', 'text-display-desktop', '56/64 · ExtraBold 800 · −2%'],
    ['Display', 'text-display', '36/44 · ExtraBold 800 · −2%'],
    ['H1', 'text-h1', '28/36 · Bold 700 · −1%'],
    ['H2', 'text-h2', '22/30 · Bold 700'],
    ['H3', 'text-h3', '18/26 · SemiBold 600'],
    ['Body Besar', 'text-body-lg', '16/26 · Regular 400'],
    ['Body', 'text-body', '14/22 · Regular 400'],
    ['Label', 'text-label', '14/20 · SemiBold 600'],
    ['Caption', 'text-caption', '12/18 · Regular 400'],
    ['Badge', 'text-badge', '12/16 · SemiBold 600'],
    [
        'Overline',
        'text-overline uppercase',
        '12/16 · Bold 700 · UPPERCASE · +1.2 (provisional 0.1em)',
    ],
];

const weights: [string, string][] = [
    ['400', 'font-normal'],
    ['500', 'font-medium'],
    ['600', 'font-semibold'],
    ['700', 'font-bold'],
    ['800', 'font-extrabold'],
];

/** Writes the computed typography of the sample into the adjacent output element. */
function TypeRow({
    name,
    className,
    spec,
}: {
    name: string;
    className: string;
    spec: string;
}) {
    return (
        <div
            className="grid gap-1 border-b border-line py-3 md:grid-cols-[10rem_1fr]"
            ref={(row) => {
                if (!row) {
                    return;
                }

                const sample = row.querySelector<HTMLElement>('[data-sample]');
                const out = row.querySelector<HTMLElement>('[data-out]');

                if (sample && out) {
                    const style = getComputedStyle(sample);
                    out.textContent = `computed: ${style.fontFamily.split(',')[0]} · ${style.fontSize}/${style.lineHeight} · weight ${style.fontWeight} · letter-spacing ${style.letterSpacing}`;
                }
            }}
        >
            <div>
                <p className="text-label text-content">{name}</p>
                <p className="text-caption text-content-muted">{className}</p>
            </div>
            <div>
                <p data-sample className={className}>
                    Solusi bibit produktif Anda
                </p>
                <p className="text-caption text-content-muted">spec: {spec}</p>
                <p data-out className="text-caption text-content-muted" />
            </div>
        </div>
    );
}

const iconInventory: [string, string, ReactNode][] = [
    ['WhatsApp', 'WhatsAppIcon (official glyph)', <WhatsAppIcon key="w" />],
    ['Instagram', 'InstagramIcon (official glyph)', <InstagramIcon key="i" />],
    ['Lokasi', 'MapPin', <MapPin key="a" />],
    ['Jam', 'Clock', <Clock key="a" />],
    ['Cari', 'Search', <Search key="a" />],
    ['Filter', 'Funnel', <Funnel key="a" />],
    ['Menu', 'Menu', <Menu key="a" />],
    ['Tutup', 'X', <X key="a" />],
    ['Panah Kanan', 'ArrowRight', <ArrowRight key="a" />],
    ['Kembali', 'ArrowLeft', <ArrowLeft key="a" />],
    ['Chevron Bawah', 'ChevronDown', <ChevronDown key="a" />],
    ['Bibit', 'Sprout', <Sprout key="a" />],
    ['Kirim', 'Truck', <Truck key="a" />],
    ['Ambil di Lokasi', 'Store', <Store key="a" />],
    ['Kalender', 'Calendar', <Calendar key="a" />],
    ['Bintang', 'Star', <Star key="a" />],
    ['Galeri', 'ImageIcon', <ImageIcon key="a" />],
    ['Artikel', 'BookOpen', <BookOpen key="a" />],
    ['Dashboard', 'LayoutDashboard', <LayoutDashboard key="a" />],
    ['Buku Kas', 'Wallet', <Wallet key="a" />],
    ['Laporan', 'ChartNoAxesColumn', <ChartNoAxesColumn key="a" />],
    ['Tambah', 'Plus', <Plus key="a" />],
    ['Ubah', 'Pencil', <Pencil key="a" />],
    ['Hapus', 'Trash2', <Trash2 key="a" />],
    ['Unduh', 'Download', <Download key="a" />],
    ['Centang', 'Check', <Check key="a" />],
    ['Info', 'Info', <Info key="a" />],
    ['Pengaturan', 'SlidersHorizontal', <SlidersHorizontal key="a" />],
    ['Keluar', 'LogOut', <LogOut key="a" />],
    ['Buah', 'Apple', <Apple key="a" />],
    ['Pohon', 'TreePine', <TreePine key="a" />],
];

export function FoundationShowcase() {
    return (
        <ShowcaseSection
            id="foundation"
            title="Design foundation"
            reference="resources/css/app.css · docs/DESIGN_SYSTEM.md · Sistem Visual — DikaFarm.pdf"
        >
            <Example
                title="Palette"
                notes="Swatch = the token class; the value shown is read live from the computed CSS custom property (a '(not defined)' value means the token did not load)."
            >
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    {palette.map(([name, role]) => (
                        <div
                            key={name}
                            className="overflow-hidden rounded-control border border-line"
                        >
                            <div
                                className="h-12"
                                style={{
                                    backgroundColor: `var(--color-${name})`,
                                }}
                            />
                            <div className="p-2">
                                <p className="text-label text-content">
                                    {name}
                                </p>
                                <p className="text-caption text-content-muted">
                                    <CssVarValue name={`--color-${name}`} />
                                </p>
                                <p className="text-caption text-content-muted">
                                    {role}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </Example>
            <Example
                title="Semantic colors"
                notes="Roles defined in app.css (primary, surface*, content*, error*, info*). `white` is Tailwind's own."
            >
                <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
                    {semantic.map((name) => (
                        <div
                            key={name}
                            className="overflow-hidden rounded-control border border-line"
                        >
                            <div
                                className="h-10"
                                style={{
                                    backgroundColor: `var(--color-${name})`,
                                }}
                            />
                            <div className="p-2">
                                <p className="text-label text-content">
                                    {name}
                                </p>
                                <p className="text-caption text-content-muted">
                                    <CssVarValue name={`--color-${name}`} />
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </Example>
            <Example
                title="Typography"
                notes="Check that the family renders as Plus Jakarta Sans (not the system fallback), and that the computed line shows the documented size/line-height/weight/tracking. Overline tracking is provisional."
            >
                {typeStyles.map(([name, className, spec]) => (
                    <TypeRow
                        key={name}
                        name={name}
                        className={className}
                        spec={spec}
                    />
                ))}
            </Example>
            <Example
                title="Font weights loaded (400, 500, 600, 700, 800)"
                notes="Each weight should look distinct; identical rows mean a weight failed to load."
            >
                <div className="flex flex-col gap-1">
                    {weights.map(([weight, className]) => (
                        <p key={weight} className={`text-body-lg ${className}`}>
                            {weight} — Bibit Kopi Arabika, Rp5.000 / polybag
                        </p>
                    ))}
                </div>
            </Example>
            <Example
                title="Spacing scale (4 px unit)"
                notes="Utilities 1/2/3/4/6/8/12/16 = 4/8/12/16/24/32/48/64 px."
            >
                <div className="flex flex-col gap-2">
                    {[1, 2, 3, 4, 6, 8, 12, 16].map((unit) => (
                        <div key={unit} className="flex items-center gap-3">
                            <span className="w-24 text-caption text-content-muted">{`${unit} → ${unit * 4}px`}</span>
                            <span
                                className="h-4 bg-leaf"
                                style={{ width: unit * 4 }}
                            />
                        </div>
                    ))}
                </div>
            </Example>
            <Example title="Radius">
                <div className="flex flex-wrap gap-4">
                    {[
                        ['rounded-thumb', '8'],
                        ['rounded-control', '12'],
                        ['rounded-card', '16'],
                        ['rounded-hero', '24'],
                        ['rounded-full', 'full'],
                    ].map(([className, label]) => (
                        <div
                            key={className}
                            className="flex flex-col items-center gap-1"
                        >
                            <div
                                className={`size-20 border border-leaf bg-light-leaf ${className}`}
                            />
                            <span className="text-caption text-content-muted">
                                {className}
                            </span>
                            <span className="text-caption text-content-muted">
                                {label}
                            </span>
                        </div>
                    ))}
                </div>
            </Example>
            <Example
                title="Shadows"
                notes="Shadow color is provisional (black)."
            >
                <div className="flex flex-wrap gap-6 bg-surface-alt p-6">
                    <div className="grid h-20 w-48 place-items-center rounded-card bg-surface text-caption shadow-card">
                        shadow-card · 0 4 16 · 10%
                    </div>
                    <div className="grid h-20 w-48 place-items-center rounded-card bg-surface text-caption shadow-floating">
                        shadow-floating · 0 8 24 · 20%
                    </div>
                </div>
            </Example>
            <Example
                title="Layout: container, grid, sidebar, breakpoints"
                notes="Resize the browser (or use the frames below) to see the grid change. layout-container content should be 1200 px wide on wide viewports. Sidebar token = 248 px."
            >
                <p className="mb-2 text-caption text-content-muted">
                    Current breakpoint:{' '}
                    <strong className="md:hidden">mobile &lt;768</strong>
                    <strong className="hidden md:inline lg:hidden">
                        tablet 768–1023
                    </strong>
                    <strong className="hidden lg:inline">desktop ≥1024</strong>
                </p>
                <div className="layout-container bg-surface-alt py-3">
                    <div
                        className="bg-light-leaf p-2 text-caption"
                        ref={(element) => {
                            if (element) {
                                element.textContent = `layout-container content width: ${element.getBoundingClientRect().width}px (grid columns ${getComputedStyle(document.documentElement).getPropertyValue('--grid-columns')}, margin ${getComputedStyle(document.documentElement).getPropertyValue('--grid-margin')}, gutter ${getComputedStyle(document.documentElement).getPropertyValue('--grid-gutter')})`;
                            }
                        }}
                    />
                    <div className="mt-3 layout-grid">
                        {Array.from({ length: 12 }, (_, index) => (
                            <div
                                key={index}
                                className="h-8 bg-leaf/30 text-center text-caption"
                            >
                                {index + 1}
                            </div>
                        ))}
                    </div>
                    <p className="mt-2 text-caption text-content-muted">
                        Only the first 4 / 8 / 12 cells fit per row at mobile /
                        tablet / desktop (rows wrap).
                    </p>
                </div>
                <div
                    className="mt-4 h-8 w-sidebar bg-leaf/30 px-2 text-caption"
                    ref={(element) => {
                        if (element) {
                            element.textContent = `w-sidebar = ${element.getBoundingClientRect().width}px`;
                        }
                    }}
                />
            </Example>
            <Example
                title="Icon inventory (31)"
                notes="29 Lucide mappings + 2 official brand glyphs. Documented size 24 px, stroke 1.75 (Lucide only; brand glyphs are filled). Compare each with the 'Ikon garis 24 px' sheet in Sistem Visual — DikaFarm.pdf."
            >
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
                    {iconInventory.map(([name, mapping, icon]) => (
                        <div
                            key={name}
                            className="flex flex-col items-center gap-1 rounded-control bg-surface-alt p-3 text-center"
                        >
                            <span className="text-content">{icon}</span>
                            <span className="text-caption text-content">
                                {name}
                            </span>
                            <span className="text-caption text-content-muted">
                                {mapping}
                            </span>
                        </div>
                    ))}
                </div>
            </Example>
        </ShowcaseSection>
    );
}
