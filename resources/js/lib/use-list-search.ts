import { router } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';

const searchDelay = 300;

/** A list searched and filtered by the server: the address holds the search, filter and page. */
export function useListSearch(
    url: string,
    applied: { q: string; status?: string },
) {
    const [query, setQuery] = useState(applied.q);

    const visit = useCallback(
        (next: { q?: string; status?: string; page?: number }) => {
            const q = (next.q ?? query).trim();
            const status = next.status ?? applied.status ?? 'semua';
            const params: Record<string, string | number> = {};

            if (q !== '') {
                params.q = q;
            }

            if (status !== 'semua') {
                params.status = status;
            }

            if (next.page !== undefined && next.page > 1) {
                params.page = next.page;
            }

            router.get(url, params, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        },
        [url, query, applied.status],
    );

    useEffect(() => {
        if (query.trim() === applied.q) {
            return;
        }

        const timer = setTimeout(() => visit({ q: query }), searchDelay);

        return () => clearTimeout(timer);
    }, [query, applied.q, visit]);

    return { query, setQuery, visit };
}
