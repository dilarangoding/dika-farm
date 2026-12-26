import type { AuthUser } from '@/types/domain';

export type Auth = {
    /** Administrator (`web` guard). */
    user: AuthUser | null;
    /** Store buyer (`customer` guard). */
    customer: AuthUser | null;
};
