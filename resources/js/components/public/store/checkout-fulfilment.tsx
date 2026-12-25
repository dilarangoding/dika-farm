import { LinkAction } from '@/components/public/link-action';
import { StoreCard } from '@/components/public/store/store-card';
import { Button } from '@/components/ui/button';
import { Callout } from '@/components/ui/callout';
import { RadioCard } from '@/components/ui/radio-card';
import { storeLinks } from '@/config/store-links';
import { formatRupiah } from '@/lib/currency';
import type { CourierRate, Customer } from '@/types/store';

export function PickupCard() {
    return (
        <StoreCard>
            <Callout title="Ambil di kebun Cilongok" showIcon>
                Jadwal ambil diatur lewat WhatsApp setelah pembayaran diterima.
            </Callout>
        </StoreCard>
    );
}

export function DeliveryAddressCard({
    customer,
    areaLabel,
}: {
    customer: Customer;
    areaLabel: string;
}) {
    return (
        <StoreCard title="Alamat">
            <div>
                <p className="text-label text-content">
                    {customer.name} · {customer.phone}
                </p>
                <p className="mt-1 text-body text-content-muted">
                    {customer.address}, {areaLabel}
                </p>
            </div>
            <LinkAction
                href={storeLinks.account}
                variant="link"
                className="h-11 self-start"
            >
                Ubah alamat
            </LinkAction>
        </StoreCard>
    );
}

export function CourierCard({
    rates,
    value,
    onChange,
    hasFailed,
}: {
    rates: readonly CourierRate[];
    value: string;
    onChange: (value: string) => void;
    hasFailed: boolean;
}) {
    return (
        <StoreCard title="Kurir dan layanan">
            {hasFailed ? (
                <>
                    <Callout tone="warning" showIcon role="alert">
                        Ongkir belum bisa dihitung. Coba lagi, atau pilih ambil
                        di kebun.
                    </Callout>
                    <Button variant="outline" disabled>
                        Coba lagi
                    </Button>
                </>
            ) : (
                <div
                    role="radiogroup"
                    aria-label="Kurir dan layanan"
                    className="flex flex-col gap-3"
                >
                    {rates.map((rate) => (
                        <RadioCard
                            key={rate.value}
                            name="courier"
                            value={rate.value}
                            checked={value === rate.value}
                            onChange={() => onChange(rate.value)}
                            title={
                                <span className="flex justify-between gap-3">
                                    <span>
                                        {rate.courier} · {rate.service}
                                    </span>
                                    <span>{formatRupiah(rate.price)}</span>
                                </span>
                            }
                            description={rate.estimate}
                        />
                    ))}
                </div>
            )}
        </StoreCard>
    );
}
