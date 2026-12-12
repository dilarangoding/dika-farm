import { ArrowRight, MapPin } from 'lucide-react';
import { orderCopy } from '@/components/public/order/order-content';
import { unavailableText } from '@/components/public/contact/contact-content';
import { useSite } from '@/config/public-site';
import { Button } from '@/components/ui/button';
import { Callout } from '@/components/ui/callout';
import { DatePicker } from '@/components/ui/date-picker';
import { Textarea } from '@/components/ui/textarea';

/** Cream panel under the receiving-method cards: pickup details and date, or the delivery address. */
export function PickupPanel({
    pickupDate,
    onPickupDateChange,
}: {
    pickupDate?: Date;
    onPickupDateChange: (date: Date) => void;
}) {
    const site = useSite();

    return (
        <div className="mt-2 rounded-card bg-surface-alt p-4">
            <div className="flex gap-4">
                <MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
                <div className="flex flex-col">
                    <p className="text-label text-content">
                        {site.locationName ?? unavailableText.location}
                    </p>
                    <p className="text-caption text-content-muted">
                        {site.address ?? unavailableText.address}
                    </p>
                    {site.directionsUrl ? (
                        <a
                            href={site.directionsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-2 text-label text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                        >
                            Buka di Google Maps
                            <ArrowRight aria-hidden="true" className="size-5" />
                        </a>
                    ) : (
                        <Button
                            variant="link"
                            disabled
                            className="mt-2 h-auto justify-start gap-2 py-0"
                        >
                            Buka di Google Maps
                            <ArrowRight aria-hidden="true" className="size-5" />
                        </Button>
                    )}
                </div>
            </div>
            <p id="pickup-date-label" className="mt-5 text-label text-content">
                Rencana tanggal &amp; jam ambil
            </p>
            <DatePicker
                aria-labelledby="pickup-date-label"
                iconPosition="end"
                placeholder="Pilih tanggal dan jam (07.00–17.00)"
                value={pickupDate}
                onChange={onPickupDateChange}
                className="mt-2"
            />
            <Callout showIcon className="mt-4 p-3">
                {orderCopy.pickupNote}
            </Callout>
        </div>
    );
}

export function DeliveryPanel({
    address,
    onAddressChange,
}: {
    address: string;
    onAddressChange: (value: string) => void;
}) {
    return (
        <div className="mt-2 rounded-card bg-surface-alt p-4">
            <label htmlFor="order-address" className="text-label text-content">
                Alamat lengkap pengiriman
            </label>
            <Textarea
                id="order-address"
                rows={3}
                placeholder="Nama jalan, RT/RW, desa, kecamatan, kota/kabupaten"
                value={address}
                onChange={(event) => onAddressChange(event.target.value)}
                className="mt-2 h-24"
            />
            <Callout showIcon className="mt-4 p-3">
                {orderCopy.deliveryNote}
            </Callout>
        </div>
    );
}
