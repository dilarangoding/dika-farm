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

    value?: Date;
    onChange: (date: Date) => void;
    placeholder?: string;

    iconPosition?: 'start' | 'end' | 'none';
    disabled?: boolean;

    formatDate?: (date: Date) => string;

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
