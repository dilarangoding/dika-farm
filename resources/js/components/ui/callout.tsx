import { Info } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type CalloutProps = Omit<ComponentProps<'div'>, 'title'> & {

    title?: string;

    tone?: 'info' | 'warning';

    showIcon?: boolean;
    children: ReactNode;
};

export function Callout({
    title,
    tone = 'info',
    showIcon = false,
    className,
    children,
    ...props
}: CalloutProps) {
    return (
        <div
            className={cn(
                'flex gap-3 rounded-control p-4',
                tone === 'warning'
                    ? 'bg-error-soft text-error'
                    : 'bg-info-soft text-info',
                className,
            )}
            {...props}
        >
            {showIcon ? (
                <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            ) : null}
            <div className="flex min-w-0 flex-col gap-1">
                {title ? <p className="text-label">{title}</p> : null}
                <div className="text-caption">{children}</div>
            </div>
        </div>
    );
}
