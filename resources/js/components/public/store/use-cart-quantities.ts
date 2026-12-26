import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { update } from '@/routes/cart';
import type { CartItem } from '@/types/store';

const SAVE_DELAY_MS = 500;

/**
 * Quantities as the buyer edits them, saved shortly after they stop. One save runs at a
 * time and always carries every unsaved quantity, so a later one cannot undo another.
 */
export function useCartQuantities(items: readonly CartItem[]) {
    const [drafts, setDrafts] = useState<Record<string, number>>({});
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string>();
    /** A rejected request is not sent again until the buyer changes something. */
    const sent = useRef('');

    const quantityOf = (item: CartItem) => drafts[item.slug] ?? item.quantity;
    const unsaved = items.filter((item) => quantityOf(item) !== item.quantity);
    const payload = JSON.stringify(
        unsaved
            .map((item) => ({ slug: item.slug, quantity: quantityOf(item) }))
            .filter(
                ({ quantity }) => Number.isInteger(quantity) && quantity > 0,
            ),
    );

    useEffect(() => {
        if (saving || payload === '[]' || payload === sent.current) {
            return;
        }

        const timer = setTimeout(() => {
            sent.current = payload;
            router.put(
                update().url,
                { items: JSON.parse(payload) },
                {
                    preserveScroll: true,
                    onStart: () => {
                        setSaving(true);
                        setError(undefined);
                    },
                    onSuccess: () => {
                        sent.current = '';
                    },
                    onError: (errors) => setError(Object.values(errors)[0]),
                    // Interrupted by another visit (removing a row): send it again.
                    onCancel: () => {
                        sent.current = '';
                    },
                    onFinish: () => setSaving(false),
                },
            );
        }, SAVE_DELAY_MS);

        return () => clearTimeout(timer);
    }, [payload, saving]);

    return {
        quantityOf,
        /** True while the page still differs from what the server has. */
        pending: saving || unsaved.length > 0,
        error,
        change: (slug: string, quantity: number) =>
            setDrafts((current) => ({ ...current, [slug]: quantity })),
        /** Puts the saved quantity back into a field left empty or at zero. */
        restoreInvalid: (slug: string) =>
            setDrafts((current) => {
                if (current[slug] === undefined || current[slug] > 0) {
                    return current;
                }

                const rest = { ...current };
                delete rest[slug];

                return rest;
            }),
    };
}
