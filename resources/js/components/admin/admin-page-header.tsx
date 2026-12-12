import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Page header of the administrative finals: optional caption/breadcrumb above,
 * Forest h1 (28 px), muted description, actions on the right. Presentation only.
 * Desktop only (hidden below `lg`): every page pairs it with an AdminMobile*Header.
 */
export function AdminPageHeader({
    eyebrow,
    title,
    description,
    actions,
    className,
}: {
    eyebrow?: ReactNode;
    title: string;
    description?: ReactNode;
    actions?: ReactNode;
    className?: string;
}) {
    return (
        <header
            className={cn(
                'hidden flex-wrap items-start justify-between gap-4 lg:flex',
                className,
            )}
        >
            <div className="min-w-0">
                {eyebrow ? (
                    <div className="text-caption text-content-muted">
                        {eyebrow}
                    </div>
                ) : null}
                <h1 className="text-h1 text-forest">{title}</h1>
                {description ? (
                    <p className="mt-1 text-body text-content-muted">
                        {description}
                    </p>
                ) : null}
            </div>
            {actions ? (
                <div className="flex flex-wrap items-center gap-3">
                    {actions}
                </div>
            ) : null}
        </header>
    );
}
