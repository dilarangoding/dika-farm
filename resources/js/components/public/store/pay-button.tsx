import { router, useHttp } from '@inertiajs/react';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Callout } from '@/components/ui/callout';
import { loadSnap } from '@/lib/snap';
import { pay } from '@/routes/customer/orders';

export type PaymentWindow = { clientKey: string; scriptUrl: string };

const FAILED = 'Pembayaran belum bisa dibuka. Coba lagi sebentar.';

/**
 * Opens the Midtrans window for an unpaid order. What the window reports is never taken
 * as proof: afterwards the page is reloaded and the server asks Midtrans itself.
 */
export function PayButton({
    orderCode,
    payment,
    openNow,
}: {
    orderCode: string;
    /** `null` while payments are not set up. */
    payment: PaymentWindow | null;
    /** Open the window as soon as the page appears. */
    openNow: boolean;
}) {
    const http = useHttp<Record<string, never>, { token: string }>({});
    const [isOpening, setOpening] = useState(false);
    const [error, setError] = useState<string>();
    const openedOnce = useRef(false);

    const open = async () => {
        if (!payment) {
            return;
        }

        setOpening(true);
        setError(undefined);

        // The status is read again, whatever happened in the window.
        const done = () => {
            setOpening(false);
            router.reload();
        };

        try {
            const [{ token }, snap] = await Promise.all([
                http.post(pay(orderCode).url),
                loadSnap(payment.scriptUrl, payment.clientKey),
            ]);
            snap.pay(token, {
                onSuccess: done,
                onPending: done,
                onError: done,
                onClose: done,
            });
        } catch {
            setOpening(false);
            setError(FAILED);
        }
    };
    const openAtStart = useEffectEvent(open);

    useEffect(() => {
        if (openNow && !openedOnce.current) {
            openedOnce.current = true;
            void openAtStart();
        }
    }, [openNow]);

    return (
        <>
            {error ? (
                <Callout tone="warning" showIcon role="alert">
                    {error}
                </Callout>
            ) : null}
            <Button onClick={open} disabled={!payment || isOpening}>
                {isOpening ? 'Membuka pembayaran...' : 'Bayar sekarang'}
            </Button>
        </>
    );
}
