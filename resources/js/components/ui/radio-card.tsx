import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type RadioCardProps = Omit<
    ComponentProps<'input'>,
    'type' | 'title' | 'children'
> & {
    title: ReactNode;
    description?: ReactNode;
    /** Optional trailing icon (decorative). In `stacked` layout it sits at the top right. */
    icon?: ReactNode;
    /** `inline` (default): radio, text, icon in one row. `stacked`: radio and icon in a top row, title and description below (Formulir Pemesanan "Metode Penerimaan"). */
    layout?: 'inline' | 'stacked';
    /** Class for the outer card (`<label>`); other props go to the radio input. */
    className?: string;
};

/**
 * Card built on a native radio input. Cards sharing a `name` form one group
 * (single selection and arrow-key navigation are native); wrap the group in a
 * `<fieldset>` with a `<legend>` for its accessible name. Works controlled
 * (`checked` + `onChange`) or uncontrolled (`defaultChecked`) and submits with
 * forms. Options, labels and layout come from the consumer (Radio · Cara Terima).
 */
export function RadioCard({
    title,
    description,
    icon,
    layout = 'inline',
    className,
    ...props
}: RadioCardProps) {
    const radio = (
        <span
            aria-hidden="true"
            className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-muted bg-surface group-has-checked/card:border-forest peer-checked:border-forest after:size-2.5 after:rounded-full group-has-checked/card:after:bg-forest peer-checked:after:bg-forest"
        />
    );
    const text = (
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-label text-content">{title}</span>
            {description ? (
                <span className="text-caption text-content-muted">
                    {description}
                </span>
            ) : null}
        </span>
    );
    const iconSlot = icon ? (
        <span aria-hidden="true" className="shrink-0 text-forest">
            {icon}
        </span>
    ) : null;

    return (
        <label
            className={cn(
                'group/card flex cursor-pointer rounded-control border border-line bg-surface p-4 has-checked:border-forest has-checked:bg-surface-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest has-disabled:cursor-not-allowed has-disabled:opacity-50',
                layout === 'stacked' ? 'flex-col gap-3' : 'items-center gap-3',
                className,
            )}
        >
            <input type="radio" className="peer sr-only" {...props} />
            {layout === 'stacked' ? (
                <>
                    <span className="flex items-center justify-between">
                        {radio}
                        {iconSlot}
                    </span>
                    <span className="flex flex-col gap-1.5">
                        <span className="text-label text-content">{title}</span>
                        {description ? (
                            <span className="text-caption text-content-muted">
                                {description}
                            </span>
                        ) : null}
                    </span>
                </>
            ) : (
                <>
                    {radio}
                    {text}
                    {iconSlot}
                </>
            )}
        </label>
    );
}
