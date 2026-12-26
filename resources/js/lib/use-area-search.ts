import { useHttp } from '@inertiajs/react';
import { useEffect, useEffectEvent, useState } from 'react';
import type { ShippingArea } from '@/types/store';

const SEARCH_DELAY_MS = 400;
const MIN_LETTERS = 3;

type SearchResult = { areas: ShippingArea[]; message: string | null };

/**
 * District search behind a `SearchSelect`. It waits for typing to stop, because each
 * search costs money, and keeps the picked area until the text is changed again.
 */
export function useAreaSearch(
    urlFor: (query: string) => string,
    initial: ShippingArea | null,
) {
    const http = useHttp<Record<string, never>, SearchResult>({});
    const [area, setArea] = useState(initial);
    const [query, setQuery] = useState(initial?.label ?? '');
    const [result, setResult] = useState<SearchResult & { term: string }>();
    const term = query === area?.label ? '' : query.trim();

    const search = useEffectEvent((wanted: string) => {
        http.cancel();
        http.get(urlFor(wanted))
            .then((found) => setResult({ ...found, term: wanted }))
            .catch(() =>
                setResult({
                    areas: [],
                    message: 'Pencarian gagal. Coba lagi sebentar.',
                    term: wanted,
                }),
            );
    });

    useEffect(() => {
        if (term.length < MIN_LETTERS) {
            return;
        }

        const timer = setTimeout(() => search(term), SEARCH_DELAY_MS);

        return () => clearTimeout(timer);
    }, [term]);

    // Answers to earlier text are ignored.
    const current = result?.term === term ? result : undefined;

    return {
        area,
        query,
        options: query === area?.label ? [area] : (current?.areas ?? []),
        emptyText:
            term.length < MIN_LETTERS
                ? `Ketik minimal ${MIN_LETTERS} huruf`
                : current === undefined
                  ? 'Mencari...'
                  : (current.message ?? 'Tidak ditemukan'),
        onQueryChange: (next: string) => {
            setQuery(next);

            if (next !== area?.label) {
                setArea(null);
            }
        },
        onSelect: (picked: ShippingArea) => {
            setArea(picked);
            setQuery(picked.label);
        },
    };
}
