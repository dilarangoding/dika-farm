import { Store, Truck } from 'lucide-react';
import { useState } from 'react';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { RadioCard } from '@/components/ui/radio-card';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Example, ShowcaseSection } from '@/components/dev/showcase-section';

const periods = [
    { value: 'day', label: 'Harian' },
    { value: 'week', label: 'Mingguan' },
    { value: 'month', label: 'Bulanan' },
    { value: 'year', label: 'Tahunan' },
    { value: 'custom', label: 'Kustom' },
];

export function InteractiveControlsShowcase() {
    const [method, setMethod] = useState('pickup');
    const [qty, setQty] = useState(10);
    const [qty2, setQty2] = useState(50);
    const [outOfRange, setOutOfRange] = useState(5);
    const [badConfig, setBadConfig] = useState(3);
    const [period, setPeriod] = useState('day');
    const [narrowPeriod, setNarrowPeriod] = useState('month');
    const [tab, setTab] = useState('riwayat');

    return (
        <ShowcaseSection
            id="c02"
            title="C-02 Interactive controls"
            reference="ui/switch, radio-card, quantity-stepper, segmented-control, tabs · Sakelar, Radio · Cara Terima, Stepper · Jumlah Bibit, Segmen · Periode Laporan, Tab · Buku Kas (PDFs)"
        >
            <Example
                title="Switch"
                notes="Track 36×20, knob 16: on = Forest, off = Line. Press Space when focused. Check the visible focus ring and the disabled look (50% opacity, provisional)."
                code={`<Switch aria-label="Tampilkan" defaultChecked />\n<Switch aria-label="…" checked={on} onChange={(e) => setOn(e.target.checked)} />`}
            >
                <div className="flex flex-wrap items-center gap-6">
                    <label className="flex items-center gap-2 text-body">
                        <Switch defaultChecked />
                        Uncontrolled on
                    </label>
                    <label className="flex items-center gap-2 text-body">
                        <Switch />
                        Uncontrolled off
                    </label>
                    <label className="flex items-center gap-2 text-body">
                        <Switch checked disabled readOnly />
                        Disabled on
                    </label>
                    <label className="flex items-center gap-2 text-body">
                        <Switch disabled />
                        Disabled off
                    </label>
                </div>
            </Example>
            <Example
                title="RadioCard"
                notes="Native radios: arrow keys move/select within the group, Tab leaves it. The trailing icon slot is Estimated from the finals. Selected = Light Leaf + Forest border."
                code={`<fieldset><legend>Cara terima</legend>\n  <RadioCard name="m" value="pickup" title="Ambil di Lokasi" description="Kebun Cilongok" checked={…} onChange={…} />\n</fieldset>`}
            >
                <fieldset className="grid max-w-2xl gap-3 md:grid-cols-3">
                    <legend className="mb-2 text-label">
                        Cara terima (contoh)
                    </legend>
                    <RadioCard
                        name="dev-method"
                        value="pickup"
                        title="Ambil di Lokasi"
                        description="Kebun Cilongok"
                        icon={<Store />}
                        checked={method === 'pickup'}
                        onChange={() => setMethod('pickup')}
                    />
                    <RadioCard
                        name="dev-method"
                        value="delivery"
                        title="Kirim ke Alamat"
                        description="Se-Pulau Jawa"
                        icon={<Truck />}
                        checked={method === 'delivery'}
                        onChange={() => setMethod('delivery')}
                    />
                    <RadioCard
                        name="dev-method"
                        value="disabled"
                        title="Opsi nonaktif"
                        description="Disabled"
                        disabled
                        checked={method === 'disabled'}
                        onChange={() => setMethod('disabled')}
                    />
                </fieldset>
                <p className="mt-2 text-caption text-content-muted">
                    Selected: {method}
                </p>
                <fieldset className="mt-4 grid max-w-xl grid-cols-2 gap-3">
                    <legend className="mb-2 text-label">
                        layout="stacked" (Formulir Pemesanan, same state)
                    </legend>
                    <RadioCard
                        layout="stacked"
                        name="dev-method-stacked"
                        value="pickup"
                        title="Ambil di Lokasi"
                        description="Kebun Cilongok"
                        icon={<Store className="size-5" />}
                        checked={method === 'pickup'}
                        onChange={() => setMethod('pickup')}
                    />
                    <RadioCard
                        layout="stacked"
                        name="dev-method-stacked"
                        value="delivery"
                        title="Kirim ke Alamat"
                        description="Se-Pulau Jawa"
                        icon={<Truck className="size-5" />}
                        checked={method === 'delivery'}
                        onChange={() => setMethod('delivery')}
                    />
                </fieldset>
            </Example>
            <Example
                title="QuantityStepper"
                notes="Illustrative development values only (not ordering rules). Check: − disabled at min, + disabled at max, step clamps to the bounds, the out-of-range value is shown unchanged until a button is pressed, invalid config disables both buttons, ArrowUp/ArrowDown on the read-only field step the value. Typing is unsupported (unspecified)."
                code={`<QuantityStepper value={qty} min={10} max={200} step={10} onChange={setQty} aria-label="Jumlah" />`}
            >
                <div className="grid max-w-xl gap-6">
                    <div>
                        <p className="mb-1 text-label">
                            min 10 · max 200 · step 10 → {qty}
                        </p>
                        <QuantityStepper
                            aria-label="Jumlah contoh 1"
                            value={qty}
                            min={10}
                            max={200}
                            step={10}
                            onChange={setQty}
                        />
                    </div>
                    <div>
                        <p className="mb-1 text-label">
                            variant="square" (Formulir Pemesanan, 48 px) → {qty}
                        </p>
                        <QuantityStepper
                            variant="square"
                            aria-label="Jumlah kotak"
                            value={qty}
                            min={10}
                            max={200}
                            step={10}
                            onChange={setQty}
                        />
                    </div>
                    <div>
                        <p className="mb-1 text-label">
                            min 0 · max 100 · step 25 → {qty2}
                        </p>
                        <QuantityStepper
                            aria-label="Jumlah contoh 2"
                            value={qty2}
                            min={0}
                            max={100}
                            step={25}
                            onChange={setQty2}
                        />
                    </div>
                    <div>
                        <p className="mb-1 text-label">
                            out of range (value 5, min 10) → {outOfRange}
                        </p>
                        <QuantityStepper
                            aria-label="Jumlah di luar rentang"
                            value={outOfRange}
                            min={10}
                            max={200}
                            step={10}
                            onChange={setOutOfRange}
                        />
                    </div>
                    <div>
                        <p className="mb-1 text-label">
                            invalid config (min 10 &gt; max 5) → {badConfig}
                        </p>
                        <QuantityStepper
                            aria-label="Konfigurasi tidak valid"
                            value={badConfig}
                            min={10}
                            max={5}
                            step={1}
                            onChange={setBadConfig}
                        />
                    </div>
                    <div>
                        <p className="mb-1 text-label">disabled</p>
                        <QuantityStepper
                            aria-label="Jumlah nonaktif"
                            value={30}
                            min={10}
                            max={200}
                            step={10}
                            onChange={() => undefined}
                            disabled
                        />
                    </div>
                </div>
            </Example>
            <Example
                title="SegmentedControl"
                notes="Native radio group: arrows change the selection. Check the narrow (220 px) container for overflow: no scrolling is implemented (Unspecified), so clipping/overflow is the known limitation."
                code={`<SegmentedControl aria-label="Periode" value={v} onChange={setV} options={[{ value: 'day', label: 'Harian' }]} />`}
            >
                <div className="flex flex-col gap-4">
                    <SegmentedControl
                        aria-label="Periode contoh"
                        value={period}
                        onChange={setPeriod}
                        options={periods}
                    />
                    <div className="w-56 border border-dashed border-line p-1">
                        <SegmentedControl
                            aria-label="Periode contoh sempit"
                            value={narrowPeriod}
                            onChange={setNarrowPeriod}
                            options={periods}
                        />
                    </div>
                    <SegmentedControl
                        aria-label="Dengan opsi nonaktif"
                        value="day"
                        onChange={() => undefined}
                        options={[
                            { value: 'day', label: 'Aktif' },
                            { value: 'x', label: 'Nonaktif', disabled: true },
                        ]}
                    />
                </div>
            </Example>
            <Example
                title="Tabs"
                notes="Radix Tabs: arrows/Home/End move focus (automatic activation), Tab moves into the panel. Underline Forest 2 px; the narrow container checks overflow (no scrolling implemented)."
                code={`<Tabs value={tab} onValueChange={setTab}><TabsList aria-label="…"><TabsTrigger value="a">A</TabsTrigger></TabsList><TabsContent value="a">…</TabsContent></Tabs>`}
            >
                <div className="flex flex-col gap-6">
                    <Tabs value={tab} onValueChange={setTab}>
                        <TabsList aria-label="Contoh tab">
                            <TabsTrigger value="riwayat">Riwayat</TabsTrigger>
                            <TabsTrigger value="pengeluaran">
                                Pengeluaran
                            </TabsTrigger>
                            <TabsTrigger value="laporan">Laporan</TabsTrigger>
                            <TabsTrigger value="nonaktif" disabled>
                                Nonaktif
                            </TabsTrigger>
                        </TabsList>
                        <TabsContent value="riwayat" className="p-3 text-body">
                            Isi panel Riwayat (contoh).
                        </TabsContent>
                        <TabsContent
                            value="pengeluaran"
                            className="p-3 text-body"
                        >
                            Isi panel Pengeluaran (contoh).
                        </TabsContent>
                        <TabsContent value="laporan" className="p-3 text-body">
                            Isi panel Laporan (contoh).
                        </TabsContent>
                    </Tabs>
                    <div className="w-56 border border-dashed border-line">
                        <Tabs defaultValue="a">
                            <TabsList aria-label="Tab sempit">
                                <TabsTrigger value="a">Riwayat</TabsTrigger>
                                <TabsTrigger value="b">Pengeluaran</TabsTrigger>
                                <TabsTrigger value="c">Laporan</TabsTrigger>
                            </TabsList>
                            <TabsContent value="a" className="p-2 text-caption">
                                Panel A
                            </TabsContent>
                            <TabsContent value="b" className="p-2 text-caption">
                                Panel B
                            </TabsContent>
                            <TabsContent value="c" className="p-2 text-caption">
                                Panel C
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            </Example>
        </ShowcaseSection>
    );
}
