import { LinkAction } from '@/components/public/link-action';
import { StoreCard } from '@/components/public/store/store-card';
import { Button } from '@/components/ui/button';
import { Callout } from '@/components/ui/callout';
import { RadioCard } from '@/components/ui/radio-card';
import { storeLinks } from '@/config/store-links';
import { formatRupiah } from '@/lib/currency';
import type { DeliveryRecipient, ShippingRates } from '@/types/store';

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
    recipient,
}: {
    recipient: DeliveryRecipient;
}) {
    return (
        <StoreCard title="Alamat">
            {recipient.isComplete ? (
                <div>
                    <p className="text-label text-content">
                        {recipient.name} · {recipient.phone}
                    </p>
                    <p className="mt-1 text-body text-content-muted">
                        {recipient.address}, {recipient.areaLabel}
                    </p>
                </div>
            ) : (
                <Callout tone="warning" showIcon>
                    Alamat pengiriman belum lengkap. Isi alamat dan kecamatan di
                    halaman Akun.
                </Callout>
            )}
            <LinkAction
                href={storeLinks.account}
                variant="link"
                className="h-11 self-start"
            >
                {recipient.isComplete ? 'Ubah alamat' : 'Isi alamat'}
            </LinkAction>
        </StoreCard>
    );
}

export function CourierCard({
    rates,
    isLoading,
    value,
    onChange,
    onRetry,
}: {
    /** Undefined until a quote has been asked for and answered. */
    rates: ShippingRates | undefined;
    isLoading: boolean;
    value: string | undefined;
    onChange: (value: string) => void;
    onRetry: () => void;
}) {
    return (
        <StoreCard title="Kurir dan layanan">
            {isLoading ? (
                <div
                    role="status"
                    className="flex animate-pulse flex-col gap-3"
                >
                    <span className="sr-only">Menghitung ongkir...</span>
                    <span className="h-16 rounded-control bg-surface-alt" />
                    <span className="h-16 rounded-control bg-surface-alt" />
                </div>
            ) : rates === undefined || rates.options.length === 0 ? (
                <>
                    <Callout tone="warning" showIcon role="alert">
                        {rates?.message ??
                            'Ongkir belum bisa dihitung. Coba lagi, atau pilih ambil di kebun.'}
                    </Callout>
                    <Button type="button" variant="outline" onClick={onRetry}>
                        Coba lagi
                    </Button>
                </>
            ) : (
                <div
                    role="radiogroup"
                    aria-label="Kurir dan layanan"
                    className="flex flex-col gap-3"
                >
                    {rates.options.map((rate) => (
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
