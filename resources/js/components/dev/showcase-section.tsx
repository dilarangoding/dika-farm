import { useState } from 'react';
import type { ReactNode, SyntheticEvent } from 'react';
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
                <p className="mt-1 text-caption text-content-muted">
                    {reference}
                </p>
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
                <p className="max-w-3xl text-caption text-content-muted">
                    {notes}
                </p>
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
                <span className="text-caption text-content-muted">
                    Frame width:
                </span>
                {viewportWidths.map((value) => (
                    <Chip
                        key={value}
                        size="compact"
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
                    sandbox="allow-scripts allow-same-origin"
                    src={`/dev/components?only=${embedId}`}
                    style={{ width, height }}
                    className="block shrink-0 border border-line bg-surface"
                />
            </div>
        </div>
    );
}

/**
 * Blocks link navigation inside previews (links and WhatsApp anchors) and
 * reports the destination. Development showcase code only: production
 * components are never wrapped by or aware of it.
 *
 * It cancels `click` (mouse, Enter on a focused link, Ctrl/Cmd/Shift-click)
 * and `auxclick` (middle-click "open in new tab") in the capture phase.
 * React events cross portals, so Popover/Dialog content rendered outside the
 * wrapper's DOM subtree is covered too. Only `preventDefault` is used, so
 * component handlers (menu closing, popover state) still run. The browser's
 * right-click context menu cannot be intercepted; inside the iframe previews
 * the `sandbox` attribute (no popups, no top navigation) is the backstop.
 * `placement="before"` shows the report above the content (use it where the
 * content is tall or fixed, e.g. the floating button previews).
 */
export function NavigationGuard({
    children,
    placement = 'after',
}: {
    children: ReactNode;
    placement?: 'before' | 'after';
}) {
    const [blocked, setBlocked] = useState<string | null>(null);

    const block = (event: SyntheticEvent) => {
        const anchor = (event.target as Element).closest('a');

        if (anchor) {
            event.preventDefault();
            setBlocked(anchor.href || '(anchor without href)');
        }
    };

    const report = (
        <p
            className={cn(
                'text-caption text-content-muted',
                placement === 'before'
                    ? 'sticky top-0 z-10 border-b border-line bg-surface-alt p-2'
                    : 'mt-2',
            )}
        >
            {blocked
                ? `Navigation blocked in the playground: ${blocked}`
                : 'Links in previews are blocked here and reported here.'}
        </p>
    );

    return (
        <div onClickCapture={block} onAuxClickCapture={block}>
            {placement === 'before' ? report : null}
            {children}
            {placement === 'after' ? report : null}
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
