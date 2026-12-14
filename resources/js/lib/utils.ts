import type { ClassValue } from 'clsx';
import { clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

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
