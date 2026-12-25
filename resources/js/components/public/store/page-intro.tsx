import type { ReactNode } from 'react';
import { Breadcrumb } from '@/components/public/breadcrumb';
import type { BreadcrumbItem } from '@/components/public/breadcrumb';

/** Cream title band of the store pages (same composition as the order and contact intros). */
export function PageIntro({
    breadcrumb,
    title,
    description,
    children,
}: {
    breadcrumb: readonly BreadcrumbItem[];
    title: string;
    description?: string;
    children?: ReactNode;
}) {
    return (
        <section aria-labelledby="page-title" className="bg-surface-alt">
            <div className="layout-container pt-6 pb-6">
                <Breadcrumb items={breadcrumb} />
                <h1
                    id="page-title"
                    className="mt-2 text-title-mobile text-forest lg:text-h1"
                >
                    {title}
                </h1>
                {description ? (
                    <p className="mt-2 text-body text-content-muted">
                        {description}
                    </p>
                ) : null}
                {children}
            </div>
        </section>
    );
}
