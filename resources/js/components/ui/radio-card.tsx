import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type RadioCardProps = Omit<
    ComponentProps<'input'>,
    'type' | 'title' | 'children'
> & {
    title: ReactNode;
    description?: ReactNode;

    icon?: ReactNode;

    layout?: 'inline' | 'stacked';

    className?: string;
};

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
