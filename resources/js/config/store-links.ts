import { cart, checkout } from '@/routes';
import { account, login, register } from '@/routes/customer';

/** Destinations of the store pages. A missing entry renders inert, never as a fake link. */
export const storeLinks: {
    register?: string;
    login?: string;
    account?: string;
    cart?: string;
    checkout?: string;
    orders?: string;
} = {
    register: register().url,
    login: login().url,
    account: account().url,
    cart: cart().url,
    checkout: checkout().url,
};
