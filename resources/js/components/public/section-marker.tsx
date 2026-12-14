import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export type SectionMarkerProps = Omit<ComponentProps<'p'>, 'children'> & {

    number: string;

    children: string;
};

export function SectionMarker({
    number,
    children,
    className,
    ...props
}: SectionMarkerProps) {
    return (
        <p className={cn('flex items-center gap-2', className)} {...props}>
            <span className="grid h-6 w-7 place-items-center rounded-sm bg-primary text-caption font-bold text-white">
                {number}
            </span>
            <span className="text-overline text-forest uppercase">
                {children}
            </span>
        </p>
    );
}
