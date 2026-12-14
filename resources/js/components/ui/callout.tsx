import { Info } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type CalloutProps = Omit<ComponentProps<'div'>, 'title'> & {

    title?: string;

    showIcon?: boolean;
    children: ReactNode;
};

export function Callout({
    title,
    showIcon = false,
    className,
    children,
    ...props
}: CalloutProps) {
    return (
        <div
            className={cn(
                'flex gap-3 rounded-control bg-info-soft p-4 text-info',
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
