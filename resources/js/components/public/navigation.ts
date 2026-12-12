/** One link of the public site navigation, supplied by the consuming page/layout. */
export type NavigationItem = {
    label: string;
    href: string;
    active?: boolean;
};
