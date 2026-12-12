import { Calendar as CalendarIcon } from 'lucide-react';
import { useState } from 'react';
import type { DateRange } from 'react-day-picker';
import {
    BottomSheet,
    BottomSheetContent,
    BottomSheetTrigger,
} from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { DatePicker } from '@/components/ui/date-picker';
import { DateRangePopover } from '@/components/ui/date-range-popover';
import {
    DialogClose,
    DialogCloseButton,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Modal, ModalContent, ModalTrigger } from '@/components/ui/modal';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { Select } from '@/components/ui/select';
import type { DateRangeValue } from '@/lib/date';
import {
    Example,
    NavigationGuard,
    ShowcaseSection,
    ViewportFrame,
} from '@/components/dev/showcase-section';

const months = [
    { value: '2026-12', label: 'Desember 2026' },
    { value: '2026-11', label: 'November 2026' },
    { value: '2026-10', label: 'Oktober 2026' },
    { value: '2026-09', label: 'September 2026' },
];
const longList = Array.from({ length: 30 }, (_, index) => ({
    value: `opt-${index + 1}`,
    label: `Opsi contoh nomor ${index + 1}`,
    disabled: index === 2,
}));
const fixedMonth = new Date(2026, 11, 1);
const d = (month: number, day: number) => new Date(2026, month - 1, day);
const presets = [
    { label: '7 hari', range: { from: d(12, 6), to: d(12, 12) } },
    { label: '30 hari', range: { from: d(11, 13), to: d(12, 12) } },
    { label: '3 bulan', range: { from: d(9, 1), to: d(11, 30) } },
];

function LongContent() {
    return (
        <div className="flex flex-col gap-2 text-body">
            {Array.from({ length: 30 }, (_, index) => (
                <p key={index}>
                    Baris isi contoh {index + 1}: teks panjang untuk memeriksa
                    pengguliran di dalam hamparan.
                </p>
            ))}
        </div>
    );
}

export function DateAndOverlaysShowcase() {
    const [month, setMonth] = useState('2026-12');
    const [single, setSingle] = useState<Date | undefined>(d(12, 7));
    const [range, setRange] = useState<DateRange | undefined>({
        from: d(12, 8),
        to: d(12, 11),
    });
    const [pickerDate, setPickerDate] = useState<Date | undefined>(undefined);
    const [pickerDate2, setPickerDate2] = useState<Date | undefined>(d(12, 12));
    const [committed, setCommitted] = useState<DateRangeValue | undefined>({
        from: d(9, 1),
        to: d(11, 30),
    });
    const [log, setLog] = useState<string[]>([]);

    return (
        <ShowcaseSection
            id="c03"
            title="C-03 Date selection and overlays"
            reference="ui/select, popover, calendar, date-picker, date-range-popover, dialog, modal, bottom-sheet · Dropdown · * , Kalender · Tanggal Ambil, Popover · Rentang Kustom (PDFs) · admin Tandai Lunas / Konfirmasi Hapus finals"
        >
            <Example
                title="Select"
                notes="Radix Select: Enter/Space/arrows open, typeahead, Escape closes, outside click dismisses, focus returns to the trigger. KNOWN: the chevron does not flip when open (the PDF shows an up chevron). Open the long list near the bottom of the viewport and in the narrow container to check collision handling and height."
                code={`<Select aria-label="Bulan" icon={<Calendar />} options={months} value={month} onValueChange={setMonth} />`}
            >
                <div className="grid max-w-3xl gap-4 md:grid-cols-2">
                    <Select
                        aria-label="Bulan (dengan ikon)"
                        icon={<CalendarIcon aria-hidden="true" />}
                        options={months}
                        value={month}
                        onValueChange={setMonth}
                    />
                    <Select
                        aria-label="Dengan placeholder"
                        placeholder="Pilih bibit"
                        options={months}
                    />
                    <Select
                        aria-label="Opsi nonaktif"
                        defaultValue="2026-11"
                        options={months.map((option, index) => ({
                            ...option,
                            disabled: index === 1,
                        }))}
                    />
                    <Select
                        aria-label="Trigger nonaktif"
                        defaultValue="2026-12"
                        options={months}
                        disabled
                    />
                    <Select
                        aria-label="Daftar panjang"
                        placeholder="Daftar panjang (30)"
                        options={longList}
                    />
                    <div className="w-48 border border-dashed border-line p-1">
                        <Select
                            aria-label="Sempit"
                            defaultValue="opt-1"
                            options={longList}
                        />
                    </div>
                </div>
                <p className="mt-2 text-caption text-content-muted">
                    Selected month: {month}
                </p>
            </Example>
            <Example
                title="Popover"
                notes="Non-modal: Escape and outside click close it, focus moves in and returns to the trigger. Placement: side/align props are Radix props; collisionPadding 16."
                code={`<Popover><PopoverTrigger asChild><Button>…</Button></PopoverTrigger><PopoverContent>…</PopoverContent></Popover>`}
            >
                <div className="flex flex-wrap gap-4">
                    {(['bottom', 'top', 'right', 'left'] as const).map(
                        (side) => (
                            <Popover key={side}>
                                <PopoverTrigger asChild>
                                    <Button variant="outline">{`side=${side}`}</Button>
                                </PopoverTrigger>
                                <PopoverContent
                                    side={side}
                                    className="w-56 p-4 text-body"
                                >
                                    Isi popover contoh ({side}). Tekan Escape
                                    atau klik di luar untuk menutup.
                                </PopoverContent>
                            </Popover>
                        ),
                    )}
                </div>
            </Example>
            <Example
                title="Calendar"
                notes="DayPicker v10 styled per Kalender · Tanggal Ambil (320 px panel, day cells 40×34, selected = Forest, disabled = Line-colored text). Disabled dates are examples only (Dec 1–6 here), not business rules. Check: Monday-first week, Indonesian labels, keyboard arrows/Page keys (navigation off disables month change)."
                code={`<Calendar mode="single" required selected={d} onSelect={setD} disabled={{ before: new Date(2026, 11, 7) }} />`}
            >
                <div className="flex flex-wrap items-start gap-6">
                    <div>
                        <p className="text-caption">
                            Single, navigation off, days before Dec 7 disabled
                        </p>
                        <div className="w-80 rounded-control border border-line">
                            <Calendar
                                mode="single"
                                required
                                defaultMonth={fixedMonth}
                                selected={single}
                                onSelect={setSingle}
                                disabled={{ before: d(12, 7) }}
                            />
                        </div>
                    </div>
                    <div>
                        <p className="text-caption">
                            Single, navigation enabled
                        </p>
                        <div className="w-80 rounded-control border border-line">
                            <Calendar
                                showNavigation
                                mode="single"
                                required
                                defaultMonth={fixedMonth}
                                selected={single}
                                onSelect={setSingle}
                            />
                        </div>
                    </div>
                    <div>
                        <p className="text-caption">
                            Range (supported by Calendar; not used by
                            DateRangePopover)
                        </p>
                        <div className="w-80 rounded-control border border-line">
                            <Calendar
                                showNavigation
                                mode="range"
                                defaultMonth={fixedMonth}
                                selected={range}
                                onSelect={setRange}
                            />
                        </div>
                    </div>
                </div>
            </Example>
            <Example
                title="DatePicker"
                notes="Trigger h48; picking a day closes the popover and focus returns to the trigger. KNOWN: a chosen date cannot be cleared. Display uses local dates with Indonesian long format."
                code={`<DatePicker aria-label="Tanggal ambil" value={date} onChange={setDate} placeholder="Pilih tanggal ambil" calendarProps={{ disabled: { before: min } }} />`}
            >
                <div className="grid max-w-3xl gap-4 md:grid-cols-2">
                    <DatePicker
                        aria-label="Tanggal (belum dipilih)"
                        value={pickerDate}
                        onChange={setPickerDate}
                        placeholder="Pilih tanggal ambil"
                        calendarProps={{
                            defaultMonth: fixedMonth,
                            disabled: { before: d(12, 7) },
                        }}
                    />
                    <DatePicker
                        aria-label="Tanggal (sudah dipilih)"
                        value={pickerDate2}
                        onChange={setPickerDate2}
                    />
                    <DatePicker
                        aria-label="Tanggal nonaktif"
                        value={pickerDate2}
                        onChange={setPickerDate2}
                        disabled
                    />
                    <DatePicker
                        aria-label="Tanggal, ikon di kanan"
                        iconPosition="end"
                        value={pickerDate}
                        onChange={setPickerDate}
                        placeholder="Pilih tanggal dan jam (07.00–17.00)"
                    />
                </div>
            </Example>
            <Example
                title="DateRangePopover"
                notes="Draft vs committed: change presets/fields, then Cancel / Escape / outside click must discard; only Terapkan commits and only for a complete range with from ≤ to (otherwise Terapkan is disabled; an inverted range is never swapped). Dari and Sampai are DatePicker triggers ('1 Sep 2026'); each opens the shared Calendar with month navigation in a nested popover: picking a day closes only that calendar, the panel stays open, Escape closes the calendar first and focus returns to its field. The second example has min 1 Sep / max 31 Dec (days outside are greyed out) and no applied value. Test the inverted case: set Dari after Sampai. Narrow (320 px) frame below."
                code={`<DateRangePopover aria-label="Periode" value={range} onApply={setRange} presets={[{ label: '7 hari', range: last7 }]} />`}
            >
                <div className="flex flex-col gap-3">
                    <DateRangePopover
                        aria-label="Periode contoh"
                        value={committed}
                        presets={presets}
                        onApply={(next) => {
                            setCommitted(next);
                            setLog((entries) =>
                                [
                                    `onApply ${next.from.toDateString()} – ${next.to.toDateString()}`,
                                    ...entries,
                                ].slice(0, 5),
                            );
                        }}
                    />
                    <DateRangePopover
                        aria-label="Periode kosong"
                        value={undefined}
                        onApply={(next) =>
                            setLog((entries) =>
                                [
                                    `onApply(empty) ${next.from.toDateString()} – ${next.to.toDateString()}`,
                                    ...entries,
                                ].slice(0, 5),
                            )
                        }
                        min={d(9, 1)}
                        max={d(12, 31)}
                    />
                    <p className="text-caption text-content-muted">
                        Committed:{' '}
                        {committed
                            ? `${committed.from.toDateString()} – ${committed.to.toDateString()}`
                            : '—'}
                    </p>
                    <ul className="text-caption text-content-muted">
                        {log.map((entry, index) => (
                            <li key={index}>{entry}</li>
                        ))}
                    </ul>
                </div>
            </Example>
            <Example
                title="DateRangePopover and DatePicker at 320 px"
                notes="Real viewport frame: the panel fits 288 px, the Dari/Sampai triggers stay usable and the nested calendar (cells shrink below 360 px) stays inside the viewport."
            >
                <ViewportFrame
                    embedId="date-range-narrow"
                    height={560}
                    initialWidth={320}
                />
            </Example>
            <Example
                title="Modal"
                notes="Radix Dialog: focus trap, Escape, focus returns to the trigger, scroll lock. Backdrop = Forest Deep 70% (Estimated). Width max 480; content scrolls when taller than the viewport. 'Locked' variant prevents Escape/outside dismissal (consumer-configurable)."
                code={`<Modal><ModalTrigger asChild>…</ModalTrigger><ModalContent><DialogHeader><DialogTitle>…</DialogTitle></DialogHeader><DialogFooter>…</DialogFooter></ModalContent></Modal>`}
            >
                <div className="flex flex-wrap gap-3">
                    <Modal>
                        <ModalTrigger asChild>
                            <Button>Open modal</Button>
                        </ModalTrigger>
                        <ModalContent>
                            <DialogHeader className="relative pr-12">
                                <DialogTitle>Judul modal contoh</DialogTitle>
                                <DialogDescription>
                                    Deskripsi pendek modal.
                                </DialogDescription>
                                <DialogCloseButton className="absolute -top-1 -right-1" />
                            </DialogHeader>
                            <p className="text-body">
                                Isi modal contoh. Coba Tab untuk memeriksa focus
                                trap.
                            </p>
                            <DialogFooter>
                                <DialogClose asChild>
                                    <Button variant="outline">Batal</Button>
                                </DialogClose>
                                <Button>Simpan</Button>
                            </DialogFooter>
                        </ModalContent>
                    </Modal>
                    <Modal>
                        <ModalTrigger asChild>
                            <Button variant="outline">
                                Open scrollable modal
                            </Button>
                        </ModalTrigger>
                        <ModalContent>
                            <DialogHeader>
                                <DialogTitle>
                                    Modal dengan isi panjang
                                </DialogTitle>
                                <DialogDescription>
                                    Isi menggulir di dalam panel.
                                </DialogDescription>
                            </DialogHeader>
                            <LongContent />
                            <DialogFooter>
                                <DialogClose asChild>
                                    <Button>Tutup</Button>
                                </DialogClose>
                            </DialogFooter>
                        </ModalContent>
                    </Modal>
                    <Modal>
                        <ModalTrigger asChild>
                            <Button variant="outline">Open locked modal</Button>
                        </ModalTrigger>
                        <ModalContent
                            onEscapeKeyDown={(event) => event.preventDefault()}
                            onInteractOutside={(event) =>
                                event.preventDefault()
                            }
                        >
                            <DialogHeader>
                                <DialogTitle>Modal terkunci</DialogTitle>
                                <DialogDescription>
                                    Escape dan klik di luar tidak menutup;
                                    gunakan tombol.
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter>
                                <DialogClose asChild>
                                    <Button>Tutup</Button>
                                </DialogClose>
                            </DialogFooter>
                        </ModalContent>
                    </Modal>
                </div>
            </Example>
            <Example
                title="BottomSheet"
                notes="Same Dialog behavior, bottom-aligned: full width, top radius 24, decorative handle (no drag), max height 90dvh, bottom padding respects the safe area (test on a device or a browser with safe-area simulation). Inspect at a narrow viewport (browser responsive mode) for realistic use."
                code={`<BottomSheet><BottomSheetTrigger asChild>…</BottomSheetTrigger><BottomSheetContent>…</BottomSheetContent></BottomSheet>`}
            >
                <div className="flex flex-wrap gap-3">
                    <BottomSheet>
                        <BottomSheetTrigger asChild>
                            <Button>Open bottom sheet</Button>
                        </BottomSheetTrigger>
                        <BottomSheetContent>
                            <DialogHeader className="relative pr-12">
                                <DialogTitle>Judul sheet contoh</DialogTitle>
                                <DialogDescription>
                                    Deskripsi pendek sheet.
                                </DialogDescription>
                                <DialogCloseButton className="absolute -top-1 -right-1" />
                            </DialogHeader>
                            <DialogFooter className="grid grid-cols-2">
                                <DialogClose asChild>
                                    <Button variant="outline">Batal</Button>
                                </DialogClose>
                                <Button>Simpan</Button>
                            </DialogFooter>
                        </BottomSheetContent>
                    </BottomSheet>
                    <BottomSheet>
                        <BottomSheetTrigger asChild>
                            <Button variant="outline">Open long sheet</Button>
                        </BottomSheetTrigger>
                        <BottomSheetContent>
                            <DialogHeader>
                                <DialogTitle>
                                    Sheet dengan isi panjang
                                </DialogTitle>
                                <DialogDescription>
                                    Isi menggulir.
                                </DialogDescription>
                            </DialogHeader>
                            <LongContent />
                            <DialogFooter>
                                <DialogClose asChild>
                                    <Button>Tutup</Button>
                                </DialogClose>
                            </DialogFooter>
                        </BottomSheetContent>
                    </BottomSheet>
                </div>
            </Example>
        </ShowcaseSection>
    );
}

/** Embed fixture (320 px frame): the corrected range popover and a DatePicker with local state. */
export function DateRangeNarrowFixture() {
    const [committed, setCommitted] = useState<DateRangeValue | undefined>({
        from: d(9, 1),
        to: d(11, 30),
    });
    const [date, setDate] = useState<Date | undefined>(undefined);

    return (
        <NavigationGuard>
            <div className="flex flex-col gap-3 p-4">
                <DateRangePopover
                    aria-label="Periode contoh"
                    value={committed}
                    onApply={setCommitted}
                    presets={[
                        {
                            label: '3 bulan',
                            range: { from: d(9, 1), to: d(11, 30) },
                        },
                        {
                            label: '30 hari',
                            range: { from: d(11, 7), to: d(12, 6) },
                        },
                    ]}
                />
                <DatePicker
                    aria-label="Tanggal contoh"
                    value={date}
                    onChange={setDate}
                    placeholder="Pilih tanggal"
                    calendarProps={{ defaultMonth: fixedMonth }}
                />
            </div>
        </NavigationGuard>
    );
}
