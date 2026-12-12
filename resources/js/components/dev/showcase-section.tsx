import { useState } from 'react';
import type { ReactNode } from 'react';
import { Chip } from '@/components/ui/chip';
import { cn } from '@/lib/utils';

/** One group of the playground (anchor target of the navigation). */
export function ShowcaseSection({
    id,
    title,
    reference,
    children,
}: {
    id: string;
    title: string;
    /** Source files/docs this group demonstrates. */
    reference?: string;
    children: ReactNode;
}) {
    return (
        <section id={id} className="scroll-mt-20 border-t border-line py-10">
            <h2 className="text-h1 text-content">{title}</h2>
            {reference ? (
                <p className="mt-1 text-caption text-content-muted">{reference}</p>
            ) : null}
            <div className="mt-6 flex flex-col gap-8">{children}</div>
        </section>
    );
}

/** A labelled example: name, notes, live preview and an optional code snippet. */
export function Example({
    title,
    notes,
    code,
    className,
    children,
}: {
    title: string;
    /** Specification notes / known limitations to check by hand. */
    notes?: string;
    code?: string;
    className?: string;
    children: ReactNode;
}) {
    return (
        <div className="flex flex-col gap-2">
            <h3 className="text-h3 text-content">{title}</h3>
            {notes ? (
                <p className="max-w-3xl text-caption text-content-muted">{notes}</p>
            ) : null}
            <div
                className={cn(
                    'rounded-card border border-line bg-surface p-5',
                    className,
                )}
            >
                {children}
            </div>
            {code ? (
                <details className="text-caption text-content-muted">
                    <summary className="cursor-pointer">Usage</summary>
                    <pre className="mt-2 overflow-x-auto rounded-control bg-surface-alt p-3 text-caption text-content">
                        {code}
                    </pre>
                </details>
            ) : null}
        </div>
    );
}

export const viewportWidths = [320, 375, 390, 768, 1024, 1440] as const;

/**
 * Real viewport preview: an iframe of this same page in `?only=<embedId>`
 * mode, so viewport-based Tailwind breakpoints react to the iframe width.
 * (A narrow `div` would not trigger media queries.)
 */
export function ViewportFrame({
    embedId,
    height = 520,
    initialWidth = 390,
}: {
    embedId: string;
    height?: number;
    initialWidth?: (typeof viewportWidths)[number];
}) {
    const [width, setWidth] = useState<number>(initialWidth);

    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
                <span className="text-caption text-content-muted">Frame width:</span>
                {viewportWidths.map((value) => (
                    <Chip
                        key={value}
                        className="h-8"
                        selected={value === width}
                        onClick={() => setWidth(value)}
                    >
                        {`${value}px`}
                    </Chip>
                ))}
            </div>
            <div className="overflow-x-auto rounded-control border border-line bg-surface-alt p-3">
                <iframe
                    title={`Preview ${embedId} at ${width}px`}
                    src={`/dev/components?only=${embedId}`}
                    style={{ width, height }}
                    className="block shrink-0 border border-line bg-surface"
                />
            </div>
        </div>
    );
}

/** Blocks link navigation inside previews (links and WhatsApp anchors) and reports it. */
export function NavigationGuard({ children }: { children: ReactNode }) {
    const [blocked, setBlocked] = useState<string | null>(null);

    return (
        <div
            onClickCapture={(event) => {
                const anchor = (event.target as Element).closest('a');

                if (anchor) {
                    event.preventDefault();
                    setBlocked(anchor.href);
                }
            }}
        >
            {children}
            <p className="mt-2 text-caption text-content-muted">
                {blocked
                    ? `Navigation blocked in the playground: ${blocked}`
                    : 'Links in previews are blocked here and reported below.'}
            </p>
        </div>
    );
}

/** Shows the computed value of a CSS custom property (empty text = token missing). */
export function CssVarValue({ name }: { name: string }) {
    return (
        <span
            ref={(element) => {
                if (element) {
                    element.textContent =
                        getComputedStyle(document.documentElement)
                            .getPropertyValue(name)
                            .trim() || '(not defined)';
                }
            }}
        />
    );
}
