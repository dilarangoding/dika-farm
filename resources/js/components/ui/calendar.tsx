import { DateLib, DayPicker } from 'react-day-picker';
import type { DayPickerProps } from 'react-day-picker';
import { id } from 'react-day-picker/locale';
import { cn } from '@/lib/utils';

export type CalendarProps = DayPickerProps & {

    showNavigation?: boolean;
};

export function Calendar({
    showNavigation = false,
    locale = id,
    weekStartsOn = 1,
    showOutsideDays = false,
    className,
    classNames,
    formatters,
    ...props
}: CalendarProps) {
    return (
        <DayPicker
            locale={locale}
            weekStartsOn={weekStartsOn}
            showOutsideDays={showOutsideDays}
            hideNavigation={!showNavigation}
            disableNavigation={!showNavigation}
            className={cn(
                'w-fit p-5 [--calendar-cell:min(2.5rem,calc((100vw_-_5rem)/7))]',
                className,
            )}
            classNames={{
                months: 'relative',
                month: 'flex flex-col',
                month_caption: 'mb-3 flex h-6 items-center',
                caption_label: 'text-label text-content',
                nav: 'absolute top-0 right-0 flex gap-1',
                button_previous:
                    'grid size-6 cursor-pointer place-items-center rounded-thumb text-content focus-visible:outline-2 focus-visible:outline-forest',
                button_next:
                    'grid size-6 cursor-pointer place-items-center rounded-thumb text-content focus-visible:outline-2 focus-visible:outline-forest',
                chevron: 'size-4 fill-current',
                month_grid: 'border-separate border-spacing-y-1.5',
                weekday:
                    'h-6 w-(--calendar-cell) text-center text-caption font-normal text-content-muted',
                day: 'h-8.5 w-(--calendar-cell) p-0 text-center text-body text-content',
                day_button:
                    'size-full cursor-pointer rounded-thumb focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-forest',
                selected: '[&>button]:bg-primary [&>button]:text-white',
                range_middle:
                    '[&>button]:rounded-none [&>button]:bg-surface-soft [&>button]:text-content',
                disabled: '[&>button]:cursor-not-allowed [&>button]:text-line',
                outside: 'invisible',
                hidden: 'invisible',
                ...classNames,
            }}
            formatters={{
                formatWeekdayName: (weekday, options, dateLib) =>
                    (dateLib ?? new DateLib(options)).format(weekday, 'EEE'),
                ...formatters,
            }}
            {...props}
        />
    );
}
