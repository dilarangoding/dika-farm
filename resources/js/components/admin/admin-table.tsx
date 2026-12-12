import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/**
 * Semantic administrative table (Dashboard "Belum lunas", Riwayat transaksi):
 * a horizontally scrollable wrapper (local overflow only), 14 px text, a Line
 * rule under the header row and between body rows. Header cells are 12 px muted
 * (`AdminTh`), cells carry no background. Use `align="right"` for amounts.
 * No sorting, selection or virtualization.
 */
export function AdminTable({
    className,
    children,
    ...props
}: ComponentProps<'table'>) {
    return (
        <div className="overflow-x-auto">
            <table
                className={cn(
                    'w-full border-collapse text-left text-body text-content [&_tbody_tr]:border-t [&_tbody_tr]:border-line [&_thead_tr]:border-b-0',
                    className,
                )}
                {...props}
            >
                {children}
            </table>
        </div>
    );
}

type Align = 'left' | 'right';

const alignClass: Record<Align, string> = {
    left: 'text-left',
    right: 'text-right',
};

export function AdminTh({
    align = 'left',
    className,
    ...props
}: ComponentProps<'th'> & { align?: Align }) {
    return (
        <th
            scope="col"
            className={cn(
                'pr-4 pb-3 text-caption font-normal text-content-muted',
                alignClass[align],
                className,
            )}
            {...props}
        />
    );
}

export function AdminTd({
    align = 'left',
    className,
    ...props
}: ComponentProps<'td'> & { align?: Align }) {
    return (
        <td
            className={cn(
                'py-3 pr-4 align-middle',
                alignClass[align],
                className,
            )}
            {...props}
        />
    );
}
