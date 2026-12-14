import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type StatCardTone = 'default' | 'highlight';

export type StatCardProps = Omit<ComponentProps<'div'>, 'children'> & {
    label: string;

    value: string;

    description?: string;

    icon?: ReactNode;

    tone?: StatCardTone;
};

const toneClasses: Record<
    StatCardTone,
    { card: string; text: string; value: string; icon: string }
> = {
    default: {
        card: 'border-line bg-surface',
        text: 'text-content-muted',
        value: 'text-content',
        icon: 'bg-surface-soft text-forest',
    },
    highlight: {
        card: 'border-forest bg-primary',
        text: 'text-light-leaf',
        value: 'text-white',
        icon: 'bg-forest-deep text-white',
    },
};

export function StatCard({
    label,
    value,
    description,
    icon,
    tone = 'default',
    className,
    ...props
}: StatCardProps) {
    const classes = toneClasses[tone];

    return (
        <div
            className={cn(
                'flex min-w-0 flex-col rounded-card border p-4 lg:p-5',
                classes.card,
                className,
            )}
            {...props}
        >
            <div className="flex items-start justify-between gap-3">
                <p className={cn('text-caption lg:text-body', classes.text)}>
                    {label}
                </p>
                {icon ? (
                    <span
                        aria-hidden="true"
                        className={cn(
                            'hidden size-9 shrink-0 place-items-center rounded-control lg:grid',
                            classes.icon,
                        )}
                    >
                        {icon}
                    </span>
                ) : null}
            </div>
            <p
                className={cn(
                    'mt-1.5 text-body-lg font-bold break-words lg:mt-3 lg:text-h1',
                    classes.value,
                )}
            >
                {value}
            </p>
            {description ? (
                <p className={cn('mt-1.5 text-caption lg:mt-2', classes.text)}>
                    {description}
                </p>
            ) : null}
        </div>
    );
}
