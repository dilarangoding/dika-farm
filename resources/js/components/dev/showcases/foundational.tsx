import { MessageCircle, Plus } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import type { BadgeTone } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { buttonClassName } from '@/components/ui/button-styles';
import type { ButtonVariant } from '@/components/ui/button-styles';
import { Callout } from '@/components/ui/callout';
import { Chip } from '@/components/ui/chip';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { WhatsAppIcon } from '@/components/ui/brand-icons';
import { Example, ShowcaseSection } from '@/components/dev/showcase-section';

const variants: ButtonVariant[] = [
    'primary',
    'outline',
    'accent',
    'whatsapp',
    'link',
];
const tones: BadgeTone[] = ['leaf', 'harvest', 'sky', 'clay', 'neutral'];
const chipLabels = ['Semua', 'Perkebunan', 'Buah', 'Kayu', 'Lainnya'];

export function FoundationalShowcase() {
    const [selected, setSelected] = useState('Semua');
    const [showHitAreas, setShowHitAreas] = useState(false);

    return (
        <ShowcaseSection
            id="c01"
            title="C-01 Foundational components"
            reference="ui/button, badge, input, textarea, chip · Sistem Visual §04 · Chip · Interaktif.pdf"
        >
            <Example
                title="Button — variants"
                notes="Height 48, radius 12. Check outline border width (2 px Estimated), accent text color, and keyboard focus ring (Tab to each; provisional 2 px outline). Hover is Unspecified (none)."
                code={`<Button variant="outline">Lihat Katalog</Button>\n<Button variant="whatsapp"><WhatsAppIcon className="size-5" />Pesan via WhatsApp</Button>`}
            >
                <div className="flex flex-wrap items-center gap-3 rounded-control bg-forest-deep p-3 md:bg-transparent md:p-0">
                    {variants.map((variant) => (
                        <Button
                            key={variant}
                            variant={variant}
                        >{`Lihat Katalog (${variant})`}</Button>
                    ))}
                </div>
                <p className="mt-2 text-caption text-content-muted">
                    On dark backgrounds the accent variant is meant for dark
                    surfaces:
                </p>
                <div className="mt-2 inline-flex rounded-control bg-forest-deep p-4">
                    <Button variant="accent">Lihat Katalog</Button>
                </div>
            </Example>
            <Example title="Button — icon + text, disabled, anchor styling">
                <div className="flex flex-wrap items-center gap-3">
                    <Button>
                        <Plus aria-hidden="true" />
                        Tambah
                    </Button>
                    <Button variant="whatsapp">
                        <WhatsAppIcon className="size-5" />
                        Pesan via WhatsApp
                    </Button>
                    <Button variant="link">
                        Selengkapnya
                        <MessageCircle aria-hidden="true" className="size-4" />
                    </Button>
                    {variants.map((variant) => (
                        <Button
                            key={variant}
                            variant={variant}
                            disabled
                        >{`Disabled ${variant}`}</Button>
                    ))}
                    <a
                        href="/dev/components?fixture=anchor"
                        className={buttonClassName('primary')}
                    >
                        Anchor with buttonClassName
                    </a>
                </div>
            </Example>
            <Example
                title="Badge — tones, height check"
                notes="Corrected in Phase 4C: filled tones have no border and should measure 24 px; neutral (Selesai) keeps its Line border and should measure 26 px, as on the Sistem Visual sheet. The guide boxes are 24 px (dashed) and 26 px (solid) tall; the numbers below are measured."
                code={`<Badge tone="clay">Habis</Badge>`}
            >
                <div className="flex flex-wrap items-center gap-3">
                    {tones.map((tone) => (
                        <div key={tone} className="flex items-center gap-2">
                            <Badge tone={tone}>{`Tone ${tone}`}</Badge>
                            <span
                                className="text-caption text-content-muted"
                                ref={(element) => {
                                    const badge =
                                        element?.previousElementSibling;

                                    if (element && badge) {
                                        element.textContent = `${badge.getBoundingClientRect().height}px`;
                                    }
                                }}
                            />
                        </div>
                    ))}
                    <span className="h-6 w-16 border border-dashed border-clay text-caption">
                        24px
                    </span>
                    <span className="h-6.5 w-16 border border-clay text-caption">
                        26px
                    </span>
                </div>
            </Example>
            <Example
                title="Input and Textarea — states"
                notes="Check: Line border default, Forest 2 px on focus (Tab/click), Clay 2 px when invalid (aria-invalid), Cream background when disabled. Textarea height follows rows."
                code={`<Input aria-invalid={Boolean(errors.name)} />\n<Textarea rows={3} />`}
            >
                <div className="grid max-w-3xl gap-4 md:grid-cols-2">
                    <div className="flex flex-col gap-1">
                        <label htmlFor="d-in-1" className="text-label">
                            Default + placeholder
                        </label>
                        <Input id="d-in-1" placeholder="Contoh: Budi Santoso" />
                        <p className="text-caption text-content-muted">
                            Nama dipakai di pesan WhatsApp.
                        </p>
                    </div>
                    <div className="flex flex-col gap-1">
                        <label htmlFor="d-in-2" className="text-label">
                            Filled
                        </label>
                        <Input id="d-in-2" defaultValue="Budi Santoso" />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label htmlFor="d-in-3" className="text-label">
                            Disabled
                        </label>
                        <Input
                            id="d-in-3"
                            defaultValue="Tidak bisa diubah"
                            disabled
                        />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label htmlFor="d-in-4" className="text-label">
                            Invalid
                        </label>
                        <Input
                            id="d-in-4"
                            defaultValue="0"
                            aria-invalid="true"
                            aria-describedby="d-in-4-err"
                        />
                        <p id="d-in-4-err" className="text-caption text-error">
                            Contoh pesan galat (teks halaman, bukan aturan
                            komponen).
                        </p>
                    </div>
                    <div className="flex flex-col gap-1">
                        <label htmlFor="d-ta-1" className="text-label">
                            Textarea (rows=3)
                        </label>
                        <Textarea id="d-ta-1" rows={3} placeholder="Catatan" />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label htmlFor="d-ta-2" className="text-label">
                            Textarea invalid / disabled
                        </label>
                        <Textarea
                            id="d-ta-2"
                            rows={2}
                            aria-invalid="true"
                            defaultValue="Invalid"
                        />
                        <Textarea
                            rows={2}
                            disabled
                            defaultValue="Disabled"
                            aria-label="Disabled textarea"
                        />
                    </div>
                </div>
            </Example>
            <Example
                title="Chip — selected, unselected, disabled, hit areas"
                notes="Corrected in Phase 4C: the button's own box is 44 px high (the touch target, real layout, no pseudo-element) and the pill inside stays 36 px (32 px for size=compact). Tick 'Show hit areas' to outline the 44 px button boxes (dashed red): they tile without overlapping, even in wrapped rows with no vertical gap (the pills then sit 8 px apart). Click in the transparent band above/below a pill: it should activate that chip only. Focus ring should hug the pill. Unselected label should be weight 500."
                code={`<Chip selected={value === 'a'} onClick={() => setValue('a')}>Semua</Chip>`}
            >
                <style>{`.dev-hit button{outline:1px dashed #A4452F}`}</style>
                <label className="mb-3 flex items-center gap-2 text-caption">
                    <input
                        type="checkbox"
                        checked={showHitAreas}
                        onChange={(event) =>
                            setShowHitAreas(event.target.checked)
                        }
                    />
                    Show hit areas
                </label>
                <div className={showHitAreas ? 'dev-hit' : undefined}>
                    <div className="flex flex-wrap gap-2">
                        {chipLabels.map((label) => (
                            <Chip
                                key={label}
                                selected={selected === label}
                                onClick={() => setSelected(label)}
                            >
                                {label}
                            </Chip>
                        ))}
                        <Chip disabled>Disabled</Chip>
                        <Chip disabled selected>
                            Disabled selected
                        </Chip>
                    </div>
                    <p className="mt-4 text-caption text-content-muted">
                        Wrapped rows (gap-x-2 gap-y-0: boxes touch, pills 8 px
                        apart):
                    </p>
                    <div className="mt-1 flex max-w-xs flex-wrap gap-x-2">
                        {chipLabels
                            .concat([
                                'Bibit kopi',
                                'Bibit aren',
                                'Bibit mahoni',
                            ])
                            .map((label) => (
                                <Chip key={label}>{label}</Chip>
                            ))}
                    </div>
                    <p className="mt-4 text-caption text-content-muted">
                        Compact size (32 px pill, still a 44 px box):
                    </p>
                    <div className="mt-1 flex max-w-xs flex-wrap gap-x-2">
                        {chipLabels
                            .concat(['Bibit kopi', 'Bibit aren'])
                            .map((label) => (
                                <Chip key={label} size="compact">
                                    {label}
                                </Chip>
                            ))}
                    </div>
                </div>
            </Example>
            <Example
                title="Callout (informational)"
                notes="Sky Light/Sky panel; two layouts evidenced by the finals: icon + text, and title + text. No ARIA role on static content; a dynamic one needs role=status/alert from the consumer. Padding/radius/sizes are Estimated."
                code={`<Callout showIcon>…</Callout>\n<Callout title="Cuma ingin menyembunyikan sementara?">…</Callout>\n<Callout role="status">…</Callout>`}
            >
                <div className="flex max-w-xl flex-col gap-3">
                    <Callout showIcon>
                        Ongkos kirim dihitung dan disepakati lewat WhatsApp.
                        Saat ini melayani pengiriman ke seluruh Pulau Jawa.
                    </Callout>
                    <Callout title="Cuma ingin menyembunyikan sementara?">
                        Matikan “Tampil di katalog” di halaman Ubah bibit,
                        datanya tetap aman.
                    </Callout>
                    <Callout role="status" showIcon>
                        Contoh dengan role=status (pengumuman dinamis, dipasang
                        oleh pemakai komponen).
                    </Callout>
                    <Callout>
                        Teks panjang tanpa spasi:
                        KataTanpaSpasiYangSangatPanjangUntukMemeriksaLuapanKonten1234567890
                    </Callout>
                </div>
            </Example>
        </ShowcaseSection>
    );
}
