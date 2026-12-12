import type { ReactNode } from 'react';
import { SectionMarker } from '@/components/public/section-marker';

/** Homepage section header: numbered overline + h2, with an optional action on the right. */
export function SectionHeading({
    id,
    number,
    overline,
    title,
    action,
}: {
    id: string;
    number: string;
    overline: string;
    title: string;
    action?: ReactNode;
}) {
    return (
        <div className="flex items-center justify-between gap-6">
            <div>
                <SectionMarker number={number}>{overline}</SectionMarker>
                <h2
                    id={id}
                    className="mt-2 text-section-mobile text-content lg:text-h2"
                >
                    {title}
                </h2>
            </div>
            {action}
        </div>
    );
}
