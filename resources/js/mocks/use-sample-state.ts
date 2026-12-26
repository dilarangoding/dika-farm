import { usePage } from '@inertiajs/react';

/** Preview switch of the sliced store pages: `?contoh=<state>`. */
export function useSampleState(): string | null {
    const { url } = usePage();

    return new URLSearchParams(url.split('?')[1] ?? '').get('contoh');
}
