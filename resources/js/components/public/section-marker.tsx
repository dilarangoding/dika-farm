import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export type SectionMarkerProps = Omit<ComponentProps<'p'>, 'children'> & {
    /** Section number, e.g. "01". */
    number: string;
    /** Overline text, e.g. "Kategori bibit" (rendered uppercase). */
    children: string;
};

/** Section overline with a Forest number tile (Komponen Halaman Publik, "01 KATEGORI BIBIT"). */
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
