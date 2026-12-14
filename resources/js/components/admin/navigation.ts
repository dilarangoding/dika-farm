import type { ReactNode } from 'react';

export type AdminNavigationItem = {
    label: string;

    href?: string;

    icon: ReactNode;
    active?: boolean;
};

export type AdminNavigationGroup = {

    title?: string;
    items: readonly AdminNavigationItem[];
};
