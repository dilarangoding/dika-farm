import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { buttonClassName } from '@/components/ui/button-styles';
import type { ButtonVariant } from '@/components/ui/button-styles';

export function LinkAction({
    href,
    variant,
    className,
    children,
}: {
    href?: string;
    variant: ButtonVariant;
    className?: string;
    children: ReactNode;
}) {
    return href ? (
        <Link href={href} className={buttonClassName(variant, className)}>
            {children}
        </Link>
    ) : (
        <Button variant={variant} className={className} disabled>
            {children}
        </Button>
    );
}
