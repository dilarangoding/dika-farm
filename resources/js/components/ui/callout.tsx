import { Info } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type CalloutProps = Omit<ComponentProps<'div'>, 'title'> & {
    /** Optional bold first line. */
    title?: string;
    /** Show the Info icon before the content (used by the title-less variant in the designs). */
    showIcon?: boolean;
    children: ReactNode;
};

/**
 * Informational callout: Sky Light panel with Sky text, optionally an Info
 * icon and/or a title (Formulir Pemesanan "Ongkos kirim…", Konfirmasi Hapus
 * "Cuma ingin menyembunyikan sementara?", Katalog Bibit admin). Static content:
 * no ARIA role is set. When it appears dynamically and must be announced,
 * pass `role="status"` (polite) or `role="alert"` (urgent) yourself. The
 * designs show only this one (Sky/info) tone.
 */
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
