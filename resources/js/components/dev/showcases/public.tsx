import { InstagramIcon } from '@/components/ui/brand-icons';
import { ArticleCard } from '@/components/public/article-card';
import { GalleryCard } from '@/components/public/gallery-card';
import { FloatingWhatsApp } from '@/components/public/floating-whatsapp';
import { MobileMenu } from '@/components/public/mobile-menu';
import { ProductCard } from '@/components/public/product-card';
import { SectionMarker } from '@/components/public/section-marker';
import { SiteFooter, SiteFooterColumn } from '@/components/public/site-footer';
import { SiteHeader } from '@/components/public/site-header';
import { StepItem } from '@/components/public/step-item';
import { TestimonialCard } from '@/components/public/testimonial-card';
import {
    devPhoneA,
    devPhoneB,
    placeholderImage,
    placeholderText,
    publicNavItems,
} from '@/components/dev/fixtures';
import {
    Example,
    NavigationGuard,
    ShowcaseSection,
    ViewportFrame,
} from '@/components/dev/showcase-section';

/** Pieces reused by the page and by the iframe embeds. */
export function HeaderFixture() {
    return (
        <SiteHeader
            homeHref="/dev/components?fixture=home"
            tagline="Pembibitan Cilongok sejak 2007"
            items={publicNavItems}
            whatsAppPhone={devPhoneA}
            whatsAppMessage="Halo (fixture)"
        />
    );
}

export function FooterFixture() {
    return (
        <SiteFooter
            description="Teks deskripsi contoh (fixture). Bukan konten bisnis."
            copyright="© 0000 Fixture · Tempat contoh"
            socialLinks={[
                {
                    label: 'Instagram (fixture)',
                    href: '/dev/components?fixture=ig',
                    icon: <InstagramIcon className="size-5" />,
                },
                {
                    label: 'Tanpa href (tampil nonaktif)',
                    icon: <InstagramIcon className="size-5" />,
                },
            ]}
        >
            <SiteFooterColumn title="Kontak">
                <span>Baris kontak contoh 1</span>
                <span>0000 0000 0001</span>
                <span>Baris kontak contoh 2</span>
                <span>0000 0000 0002</span>
            </SiteFooterColumn>
            <SiteFooterColumn title="Alamat kebun">
                <span>Alamat contoh, RT 0 RW 0, Kecamatan Contoh</span>
            </SiteFooterColumn>
            <SiteFooterColumn title="Jam layanan">
                <span>Hari contoh</span>
                <span>00.00–00.00</span>
            </SiteFooterColumn>
            <SiteFooterColumn title="Menu">
                {publicNavItems.map((item) => (
                    <a key={item.href} href={item.href}>
                        {item.label}
                    </a>
                ))}
            </SiteFooterColumn>
        </SiteFooter>
    );
}

export function CardsFixture() {
    return (
        <div className="grid grid-cols-2 gap-3 p-3 lg:grid-cols-4 lg:gap-6">
            <ProductCard
                href="/dev/components?fixture=p1"
                imageSrc={placeholderImage(400, 300, 'foto')}
                imageAlt="Foto contoh"
                category="Kategori"
                name="Nama produk contoh"
                price="Rp0 / satuan"
                availability="Tersedia"
            />
            <ProductCard
                href="/dev/components?fixture=p2"
                imageSrc={placeholderImage(300, 600, 'foto tinggi')}
                imageAlt="Foto contoh tinggi"
                category="Kategori"
                name={placeholderText.long}
                price="Rp15.000.000 / satuan"
                availability="Terbatas"
            />
            <ProductCard
                href="/dev/components?fixture=p3"
                imageSrc={placeholderImage(800, 200, 'foto lebar')}
                imageAlt="Foto contoh lebar"
                category={placeholderText.unbroken}
                name="Nama pendek"
                price="Rp0 / satuan"
                availability="Masa Semai"
            />
            <ProductCard
                href="/dev/components?fixture=p4"
                imageSrc={placeholderImage(400, 300, 'foto')}
                imageAlt=""
                category="Kategori"
                name="Nama produk"
                price="Rp0 / satuan"
                availability="Habis"
            />
            <ArticleCard
                className="col-span-2"
                href="/dev/components?fixture=a1"
                imageSrc={placeholderImage(600, 300, 'sampul')}
                imageAlt="Sampul contoh"
                category="Kategori artikel"
                title="Judul artikel contoh"
                excerpt="Ringkasan artikel contoh satu atau dua kalimat."
                actionLabel="Baca selengkapnya"
            />
            <ArticleCard
                className="col-span-2"
                href="/dev/components?fixture=a2"
                imageSrc={placeholderImage(300, 600, 'sampul tinggi')}
                imageAlt=""
                category="Kategori artikel"
                title={placeholderText.long}
                excerpt={placeholderText.long}
                actionLabel="Baca selengkapnya"
            />
        </div>
    );
}

export function PublicShowcase() {
    return (
        <ShowcaseSection
            id="c05"
            title="C-05 Public website components"
            reference="components/public/* · Komponen Halaman Publik.pdf · Menu · Website Mobile.pdf · public desktop/mobile finals. All content below is placeholder fixture content (fictional numbers, generated placeholder images)."
        >
            <Example
                title="SiteHeader (this page's viewport)"
                notes="≥1024 px: inline nav + WhatsApp button, 81 px high, active item underlined; below: logo + menu button, 63 px high. Tablet (768–1023) uses the mobile presentation (provisional). Real viewport behavior: use the frames below or the browser's responsive mode — this page is wider than 1024 px on desktop."
                code={`<SiteHeader items={items} tagline="…" homeHref="/" whatsAppPhone={phone} />`}
            >
                <NavigationGuard>
                    <HeaderFixture />
                </NavigationGuard>
            </Example>
            <Example
                title="SiteHeader / MobileMenu in real viewport frames"
                notes="Iframes of this page: media queries follow the frame width. Open the menu in the 390 px frame. Check: focus trap, Escape, X in the header position, link choice closes it, scroll when taller than the frame."
            >
                <ViewportFrame embedId="header" height={420} />
            </Example>
            <Example
                title="MobileMenu — standalone (full-screen dialog)"
                notes="Opens a full-screen modal dialog over the playground. Also check the 'no valid WhatsApp number' variant: the bottom button stays visible but disabled (not focusable)."
                code={`<MobileMenu items={items} tagline="…" whatsAppPhone={phone} />`}
            >
                <NavigationGuard>
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <MobileMenu
                                items={publicNavItems}
                                tagline="Pembibitan Cilongok sejak 2007"
                                whatsAppPhone={devPhoneA}
                            />
                            <span className="text-caption">with WhatsApp</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <MobileMenu
                                items={publicNavItems}
                                whatsAppPhone="abc"
                            />
                            <span className="text-caption">
                                invalid phone (disabled button)
                            </span>
                        </div>
                    </div>
                </NavigationGuard>
            </Example>
            <Example
                title="SiteFooter"
                notes="Mobile: brand block then a 2-column grid; ≥1024: brand in 4 of 12 columns + 4 columns of 2. The link without href is not rendered. Check the Forest Deep 50 px copyright band."
                code={`<SiteFooter description="…" socialLinks={[{ label: 'Instagram', href, icon }]} copyright="…"><SiteFooterColumn title="Kontak">…</SiteFooterColumn></SiteFooter>`}
            >
                <NavigationGuard>
                    <FooterFixture />
                </NavigationGuard>
                <div className="mt-4">
                    <ViewportFrame embedId="footer" height={640} />
                </div>
            </Example>
            <Example
                title="FloatingWhatsApp"
                notes="`fixed` positioning is isolated in iframes so it does not cover this page. Expected: 56 px green circle, 16 px from the edges (32 px right on ≥1024, Estimated), safe-area bottom offset. Single contact = direct link; several = popover chooser; none/invalid = the same circle stays visible but disabled (accessible name 'Chat WhatsApp (belum tersedia)', no navigation). Chat links are blocked inside the frames as well (guard + iframe sandbox): clicking, Enter and middle-click only report the generated URL at the top of the frame; nothing opens."
                code={`<FloatingWhatsApp contacts={[{ label: 'A', phone: pa }, { label: 'B', phone: pb }]} message="…" />`}
            >
                <div className="grid gap-6 md:grid-cols-3">
                    {(
                        [
                            'floating-single',
                            'floating-multi',
                            'floating-none',
                        ] as const
                    ).map((id) => (
                        <div key={id}>
                            <p className="mb-1 text-caption">{id}</p>
                            <ViewportFrame
                                embedId={id}
                                height={320}
                                initialWidth={375}
                            />
                        </div>
                    ))}
                </div>
            </Example>
            <Example
                title="ProductCard and ArticleCard — crops and long content"
                notes="Image heights are fixed (140 / 160 px) with object-cover: check the tall, wide and 4:3 placeholders crop without distortion; long names/prices/unbroken text must not break the card. Frame at 320–390 px shows the 2-column mobile grid."
                code={`<ProductCard href={url} imageSrc={src} imageAlt="…" category="…" name="…" price="Rp0 / satuan" availability="Tersedia" />`}
            >
                <NavigationGuard>
                    <div className="rounded-control bg-surface-alt">
                        <CardsFixture />
                    </div>
                </NavigationGuard>
                <div className="mt-4">
                    <ViewportFrame
                        embedId="cards"
                        height={720}
                        initialWidth={375}
                    />
                </div>
            </Example>
            <Example
                title="GalleryCard"
                notes="Static tile: 156 px image block (radius 16) + 12 px muted caption; fills its cell (190 px in the desktop grid). Without a photo a Light Leaf block keeps the place. Not interactive (no lightbox in the finals)."
                code={`<GalleryCard imageSrc={src} imageAlt="" caption="Bibit kopi umur 6 bulan" />`}
            >
                <div className="grid max-w-3xl grid-cols-3 gap-3">
                    <GalleryCard
                        imageSrc={placeholderImage(380, 312, 'foto')}
                        imageAlt=""
                        caption="Tile with a photo (fixture)"
                    />
                    <GalleryCard imageAlt="" caption="Tile without a photo" />
                    <GalleryCard
                        imageSrc={placeholderImage(380, 312, 'foto')}
                        imageAlt=""
                        caption={placeholderText.long}
                    />
                </div>
            </Example>
            <Example
                title="TestimonialCard, StepItem, SectionMarker"
                notes="Placeholder people/text only. Default testimonial background is Cream; the second row overrides it to white as on the Galeri page. Check star rendering (Lucide, Estimated) and the avatar initials."
                code={`<TestimonialCard rating={5} quote="…" name="Nama Contoh" description="Peran · Kota" />`}
            >
                <div className="flex flex-col gap-6">
                    <SectionMarker number="01">Kategori contoh</SectionMarker>
                    <div className="grid gap-4 md:grid-cols-3">
                        <TestimonialCard
                            rating={5}
                            quote="Kutipan contoh (fixture), bukan testimoni nyata."
                            name="Nama Contoh"
                            description="Peran contoh · Kota contoh"
                        />
                        <TestimonialCard
                            rating={3}
                            className="border border-line bg-surface"
                            quote={placeholderText.long}
                            name="Nama Panjang Sekali Untuk Pengujian"
                            description={placeholderText.long}
                        />
                        <TestimonialCard
                            quote="Tanpa bintang dan tanpa keterangan."
                            name="Satu"
                            initials="X1"
                        />
                    </div>
                    <div className="grid gap-4 md:grid-cols-3">
                        <StepItem
                            number={1}
                            title="Langkah contoh"
                            description="Deskripsi langkah contoh."
                        />
                        <StepItem
                            number={2}
                            title={placeholderText.long}
                            description={placeholderText.long}
                        />
                        <StepItem
                            number="3"
                            title="Langkah"
                            description={placeholderText.unbroken}
                        />
                    </div>
                </div>
            </Example>
        </ShowcaseSection>
    );
}

export function floatingEmbeds() {
    return {
        single: (
            <FloatingWhatsApp
                contacts={[{ label: 'Kontak A (fixture)', phone: devPhoneA }]}
                message="Halo (fixture)"
            />
        ),
        multi: (
            <FloatingWhatsApp
                contacts={[
                    {
                        label: 'Kontak A (fixture)',
                        phone: devPhoneA,
                        description: '0000 0000 0001',
                    },
                    { label: 'Kontak B (fixture)', phone: devPhoneB },
                    { label: 'Tidak valid', phone: 'abc' },
                ]}
            />
        ),
        none: (
            <FloatingWhatsApp
                contacts={[{ label: 'Tidak valid', phone: '' }]}
            />
        ),
    };
}
