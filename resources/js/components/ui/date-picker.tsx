import { Calendar as CalendarIcon, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { Calendar } from '@/components/ui/calendar';
import type { CalendarProps } from '@/components/ui/calendar';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { triggerClasses } from '@/components/ui/trigger-styles';
import { formatLongDate } from '@/lib/date';
import { cn } from '@/lib/utils';

export type DatePickerProps = {
    /** Selected local calendar date; controlled. */
    value?: Date;
    onChange: (date: Date) => void;
    placeholder?: string;
    /** `start` (default): calendar icon first and a trailing chevron. `end`: calendar icon at the right, no chevron (Formulir Pemesanan "Rencana tanggal & jam ambil"). `none`: text only, no icons (the administrative forms and the Tandai lunas modal). */
    iconPosition?: 'start' | 'end' | 'none';
    disabled?: boolean;
    /** Text shown for the selected date; defaults to e.g. "Senin, 7 Desember 2026". */
    formatDate?: (date: Date) => string;
    /** Calendar options: disabled dates, month, locale, navigation, … */
    calendarProps?: Omit<
        CalendarProps,
        'mode' | 'selected' | 'onSelect' | 'required'
    >;
    id?: string;
    'aria-label'?: string;
    'aria-labelledby'?: string;
    'aria-describedby'?: string;
    className?: string;
};

/**
 * Single-date picker: a trigger button plus a Calendar in a Popover. Picking a
 * day calls `onChange` and closes the popover; focus returns to the trigger.
 * A chosen date cannot be cleared from the UI (unspecified). Dates are local
 * calendar dates, with no UTC conversion or serialization.
 */
export function DatePicker({
    value,
    onChange,
    placeholder = 'Pilih tanggal',
    iconPosition = 'start',
    disabled,
    formatDate = formatLongDate,
    calendarProps,
    className,
    ...triggerProps
}: DatePickerProps) {
    const [open, setOpen] = useState(false);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    disabled={disabled}
                    className={cn(
                        triggerClasses,
                        !value && 'text-content-muted',
                        className,
                    )}
                    {...triggerProps}
                >
                    {iconPosition === 'start' ? (
                        <CalendarIcon
                            aria-hidden="true"
                            className="text-content"
                        />
                    ) : null}
                    <span className="min-w-0 flex-1 truncate">
                        {value ? formatDate(value) : placeholder}
                    </span>
                    {iconPosition === 'start' ? (
                        <ChevronDown
                            aria-hidden="true"
                            className="text-content"
                        />
                    ) : iconPosition === 'end' ? (
                        <CalendarIcon
                            aria-hidden="true"
                            className="text-content"
                        />
                    ) : null}
                </button>
            </PopoverTrigger>
            <PopoverContent className="w-80">
                <Calendar
                    defaultMonth={value}
                    {...calendarProps}
                    mode="single"
                    required
                    selected={value}
                    onSelect={(date) => {
                        onChange(date);
                        setOpen(false);
                    }}
                />
            </PopoverContent>
        </Popover>
    );
}
