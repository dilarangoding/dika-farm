import type { ClassValue } from 'clsx';
import { clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * Registers the DikaFarm theme tokens from resources/css/app.css so that
 * `text-label` (font size) is not mistaken for a text color and dropped when
 * merged with `text-white`. Keep in sync with the @theme block.
 */
const twMerge = extendTailwindMerge({
    extend: {
        theme: {
            text: [
                'display-desktop',
                'display',
                'hero-mobile',
                'title-mobile',
                'section-mobile',
                'h1',
                'h2',
                'h3',
                'body-lg',
                'body',
                'label',
                'caption',
                'badge',
                'overline',
            ],
            radius: ['thumb', 'control', 'card', 'hero'],
            shadow: ['card', 'floating'],
        },
    },
});

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}
