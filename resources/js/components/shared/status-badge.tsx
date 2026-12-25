import { Badge } from '@/components/ui/badge';
import type { BadgeProps, BadgeTone } from '@/components/ui/badge';

const statusTones = {
    availability: {
        Tersedia: 'leaf',
        Terbatas: 'harvest',
        'Masa Semai': 'sky',
        Habis: 'clay',
    },
    payment: {
        Lunas: 'leaf',
        DP: 'harvest',
        'Belum Dibayar': 'clay',

        Dibatalkan: 'neutral',
    },
    order: {
        'Menunggu Bayar': 'harvest',
        Dibayar: 'leaf',
        Disiapkan: 'sky',
        'Siap Diambil': 'leaf',
        Dikirim: 'sky',
        Selesai: 'neutral',
        Dibatalkan: 'neutral',
        Kedaluwarsa: 'clay',
    },
    article: {
        Terbit: 'leaf',
        Draf: 'sky',
    },
} as const satisfies Record<string, Record<string, BadgeTone>>;

export type StatusDomain = keyof typeof statusTones;

export type StatusBadgeProps<D extends StatusDomain = StatusDomain> = Omit<
    BadgeProps,
    'tone' | 'children'
> & {
    domain: D;

    status: keyof (typeof statusTones)[D] & string;
};

export function StatusBadge<D extends StatusDomain>({
    domain,
    status,
    ...props
}: StatusBadgeProps<D>) {
    const tones: Record<string, BadgeTone> = statusTones[domain];

    return (
        <Badge tone={tones[status] ?? 'neutral'} {...props}>
            {status}
        </Badge>
    );
}
