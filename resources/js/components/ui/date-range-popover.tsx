import { Calendar as CalendarIcon, ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { Input } from '@/components/ui/input';
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { triggerClasses } from '@/components/ui/trigger-styles';
import {
    formatDateRange,
    fromDateInputValue,
    isSameDay,
    toDateInputValue,
} from '@/lib/date';
import type { DateRangeValue } from '@/lib/date';
import { cn } from '@/lib/utils';

export type DateRangePreset = { label: string; range: DateRangeValue };

export type DateRangePopoverProps = {
    /** Committed range; changes only when the user applies. */
    value?: DateRangeValue;
    onApply: (range: DateRangeValue) => void;
    /** Quick ranges computed by the consumer (the component has no "today"). */
    presets?: readonly DateRangePreset[];
    /** Optional limits for the date fields. */
    min?: Date;
    max?: Date;
    placeholder?: string;
    title?: string;
    fromLabel?: string;
    toLabel?: string;
    cancelLabel?: string;
    applyLabel?: string;
    formatRange?: (range: DateRangeValue) => string;
    disabled?: boolean;
    id?: string;
    'aria-label'?: string;
    'aria-labelledby'?: string;
    className?: string;
};

type Draft = { from?: Date; to?: Date };

/**
 * Date-range filter (Popover · Rentang Kustom): trigger + panel with optional
 * preset chips, "from"/"to" date fields and Cancel/Apply. Edits go to a draft;
 * `onApply` fires only on Apply and only with a complete range where
 * from <= to. Cancel, Escape and outside click discard the draft. Presets are
 * supplied by the consumer. The reference shows no calendar grid, so the fields
 * are native date inputs (local dates, no UTC conversion). Labels default to
 * Indonesian and are configurable.
 */
export function DateRangePopover({
    value,
    onApply,
    presets = [],
    min,
    max,
    placeholder = 'Pilih rentang tanggal',
    title = 'Rentang tanggal',
    fromLabel = 'Dari',
    toLabel = 'Sampai',
    cancelLabel = 'Batal',
    applyLabel = 'Terapkan',
    formatRange = formatDateRange,
    disabled,
    className,
    ...triggerProps
}: DateRangePopoverProps) {
    const fieldId = useId();
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState<Draft>({});

    const handleOpenChange = (next: boolean) => {
        if (next) {
            setDraft({ from: value?.from, to: value?.to });
        }

        setOpen(next);
    };

    const isDraftValid =
        draft.from !== undefined &&
        draft.to !== undefined &&
        draft.from.getTime() <= draft.to.getTime();

    const apply = () => {
        if (draft.from && draft.to && isDraftValid) {
            onApply({ from: draft.from, to: draft.to });
            setOpen(false);
        }
    };

    return (
        <Popover open={open} onOpenChange={handleOpenChange}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    disabled={disabled}
                    className={cn(
                        triggerClasses,
                        'h-11 w-auto font-semibold',
                        !value && 'font-normal text-content-muted',
                        className,
                    )}
                    {...triggerProps}
                >
                    <CalendarIcon aria-hidden="true" className="text-content" />
                    <span>{value ? formatRange(value) : placeholder}</span>
                    <ChevronDown aria-hidden="true" className="text-content" />
                </button>
            </PopoverTrigger>
            <PopoverContent
                sideOffset={8}
                className="w-95 max-w-[calc(100vw-2rem)] rounded-card p-4.5"
            >
                <h2 className="text-h3 text-content">{title}</h2>
                {presets.length > 0 ? (
                    <div className="mt-2.5 -mb-1.5 flex flex-wrap gap-x-2">
                        {presets.map((preset) => (
                            <Chip
                                key={preset.label}
                                size="compact"
                                selected={
                                    isSameDay(draft.from, preset.range.from) &&
                                    isSameDay(draft.to, preset.range.to)
                                }
                                onClick={() =>
                                    setDraft({
                                        from: preset.range.from,
                                        to: preset.range.to,
                                    })
                                }
                            >
                                {preset.label}
                            </Chip>
                        ))}
                    </div>
                ) : null}
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor={`${fieldId}-from`}
                            className="text-caption text-content"
                        >
                            {fromLabel}
                        </label>
                        <Input
                            id={`${fieldId}-from`}
                            type="date"
                            className="h-10"
                            value={toDateInputValue(draft.from)}
                            min={toDateInputValue(min) || undefined}
                            max={toDateInputValue(draft.to ?? max) || undefined}
                            onChange={(event) =>
                                setDraft((current) => ({
                                    ...current,
                                    from: fromDateInputValue(event.target.value),
                                }))
                            }
                        />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor={`${fieldId}-to`}
                            className="text-caption text-content"
                        >
                            {toLabel}
                        </label>
                        <Input
                            id={`${fieldId}-to`}
                            type="date"
                            className="h-10"
                            value={toDateInputValue(draft.to)}
                            min={toDateInputValue(draft.from ?? min) || undefined}
                            max={toDateInputValue(max) || undefined}
                            onChange={(event) =>
                                setDraft((current) => ({
                                    ...current,
                                    to: fromDateInputValue(event.target.value),
                                }))
                            }
                        />
                    </div>
                </div>
                <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                    <PopoverClose asChild>
                        <Button variant="outline" className="h-10 px-4">
                            {cancelLabel}
                        </Button>
                    </PopoverClose>
                    <Button
                        className="h-10 px-4"
                        disabled={!isDraftValid}
                        onClick={apply}
                    >
                        {applyLabel}
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    );
}
