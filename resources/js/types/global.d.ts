import type { Auth } from '@/types/auth';
import type { Flash, SharedSite } from '@/types/domain';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            flash: Flash;
            site?: SharedSite | null;
            [key: string]: unknown;
        };
    }
}
