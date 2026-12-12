import { InstagramIcon, WhatsAppIcon } from '@/components/ui/brand-icons';
import { Logo } from '@/components/shared/logo';
import { StatusBadge } from '@/components/shared/status-badge';
import { WhatsAppButton } from '@/components/shared/whatsapp-button';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { devPhoneA } from '@/components/dev/fixtures';
import {
    Example,
    NavigationGuard,
    ShowcaseSection,
} from '@/components/dev/showcase-section';

const destinations: [string, string, string | undefined][] = [
    [
        'Valid fixture + message with special characters',
        '+62 000-0000-0001',
        'Halo, saya mau pesan 10 bibit & tanya harga?',
    ],
    ['Valid fixture without message', devPhoneA, undefined],
    [
        'Valid fixture with grouping characters',
        '(+62) 000.0000.0002',
        undefined,
    ],
    ['Invalid: empty string', '', undefined],
    ['Invalid: no digits', 'abc', 'x'],
    ['Invalid: letters mixed in', '62abc0000000001', undefined],
    ['Invalid: national format (leading 0)', '0812 0000 0000', undefined],
    ['Invalid: too short', '+62 123', undefined],
    ['Invalid: too long (16 digits)', '6200000000000001', undefined],
    ['Invalid: "+" not at the start', '62+0000000001', undefined],
];

export function SharedShowcase() {
    return (
        <ShowcaseSection
            id="c04"
            title="C-04 Shared application components"
            reference="shared/logo, whatsapp-button, status-badge · ui/brand-icons · Komponen Halaman Publik / Komponen Admin / Sistem Visual §04"
        >
            <Example
                title="Logo"
                notes="Original JPEG extracted from the design PDF, cropped to a circle. Documented mark sizes: 36 (md, header) and 40 (lg, footer/sidebar). Inverse tone = white name for photo panels (Estimated). Check sharpness at 2x display."
                code={`<Logo tagline="Pembibitan Cilongok sejak 2007" />\n<Logo size="lg" tagline="Panel admin" />\n<Logo tone="inverse" />`}
            >
                <div className="flex flex-wrap items-center gap-8">
                    <Logo tagline="Pembibitan Cilongok sejak 2007" />
                    <Logo />
                    <Logo size="lg" />
                    <Logo size="lg" tagline="Panel admin" />
                    <div className="rounded-control bg-forest-deep p-4">
                        <Logo
                            tone="inverse"
                            tagline="Pembibitan Cilongok sejak 2007"
                        />
                    </div>
                </div>
            </Example>
            <Example
                title="Official brand icons"
                notes="Filled official glyphs, 24 px default, currentColor. The design sheet draws them as thin line icons; compare appearance. Use only the permitted colors (white/black/green per the brand packs; Ink usage is pending confirmation)."
                code={`<WhatsAppIcon className="size-7" />`}
            >
                <div className="flex flex-wrap items-center gap-6">
                    <WhatsAppIcon />
                    <WhatsAppIcon className="size-5" />
                    <WhatsAppIcon className="size-7" />
                    <InstagramIcon />
                    <InstagramIcon className="size-5" />
                    <InstagramIcon className="size-7" />
                    <span className="rounded-full bg-primary p-2 text-white">
                        <InstagramIcon className="size-5" />
                    </span>
                    <span className="rounded-full bg-whatsapp p-2 text-white">
                        <WhatsAppIcon className="size-7" />
                    </span>
                </div>
            </Example>
            <Example
                title="WhatsAppButton and URL generation"
                notes="FICTIONAL numbers only. Clicks are blocked by the playground guard and the target URL is reported (nothing is opened or sent). Contract (lib/whatsapp.ts): optional leading +, 8–15 digits, first digit 1–9, separators space . - ( ) allowed. A missing/invalid destination renders the SAME button as a native disabled <button> (80 % opacity, not focusable, no href, sr-only 'belum tersedia'), so inline actions (SiteHeader, MobileMenu, Homepage, Catalog) keep their composition; FloatingWhatsApp is different and renders nothing. Its row then shows 'undefined'. Expected for valid ones: https://wa.me/<digits>?text=<URL-encoded message>. Syntax check only: a valid number is not proven to be registered with WhatsApp."
                code={`<WhatsAppButton phone={contact.phone} message="Halo…">Pesan via WhatsApp</WhatsAppButton>`}
            >
                <NavigationGuard>
                    <div className="flex flex-col gap-4">
                        {destinations.map(([label, phone, message]) => (
                            <div
                                key={label}
                                className="flex flex-wrap items-center gap-3"
                            >
                                <WhatsAppButton phone={phone} message={message}>
                                    Pesan via WhatsApp
                                </WhatsAppButton>
                                <div className="text-caption text-content-muted">
                                    <p>{label}</p>
                                    <p>
                                        buildWhatsAppUrl →{' '}
                                        {buildWhatsAppUrl(phone, message) ??
                                            'undefined'}
                                    </p>
                                </div>
                            </div>
                        ))}
                        <WhatsAppButton
                            phone={devPhoneA}
                            newTab={false}
                            className="w-full max-w-xs"
                        >
                            Same tab, full width
                        </WhatsAppButton>
                        <div className="flex flex-wrap items-center gap-3 rounded-control bg-forest-deep p-4">
                            <WhatsAppButton
                                phone={devPhoneA}
                                variant="outline"
                                icon={false}
                                className="border-white bg-transparent text-white"
                            >
                                Outline, no icon (valid)
                            </WhatsAppButton>
                            <WhatsAppButton
                                variant="outline"
                                icon={false}
                                className="border-white bg-transparent text-white"
                            >
                                Outline, no icon (phone missing)
                            </WhatsAppButton>
                            <WhatsAppButton>
                                Phone missing (disabled)
                            </WhatsAppButton>
                        </div>
                    </div>
                </NavigationGuard>
            </Example>
            <Example
                title="StatusBadge"
                notes="Label ↔ tone mappings per domain. Verify colors against Sistem Visual §04 and the admin finals. The unknown status must render neutral (not green/red)."
                code={`<StatusBadge domain="availability" status="Terbatas" />`}
            >
                <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap gap-2">
                        <span className="w-24 text-caption">availability</span>
                        <StatusBadge domain="availability" status="Tersedia" />
                        <StatusBadge domain="availability" status="Terbatas" />
                        <StatusBadge
                            domain="availability"
                            status="Masa Semai"
                        />
                        <StatusBadge domain="availability" status="Habis" />
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <span className="w-24 text-caption">payment</span>
                        <StatusBadge domain="payment" status="Lunas" />
                        <StatusBadge domain="payment" status="DP" />
                        <StatusBadge domain="payment" status="Belum Dibayar" />
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <span className="w-24 text-caption">order</span>
                        <StatusBadge domain="order" status="Disiapkan" />
                        <StatusBadge domain="order" status="Selesai" />
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <span className="w-24 text-caption">article</span>
                        <StatusBadge domain="article" status="Terbit" />
                        <StatusBadge domain="article" status="Draf" />
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <span className="w-24 text-caption">unknown</span>
                        <StatusBadge
                            domain="order"
                            status={'Status tidak dikenal' as never}
                        />
                    </div>
                </div>
            </Example>
        </ShowcaseSection>
    );
}
