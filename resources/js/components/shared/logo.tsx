import type { ComponentProps } from 'react';
import logoUrl from '../../../images/dikafarm-logo.jpg';
import { cn } from '@/lib/utils';

export type LogoSize = 'md' | 'lg';
export type LogoTone = 'default' | 'inverse';

export type LogoProps = Omit<ComponentProps<'div'>, 'children'> & {
    /** md: 36px mark (site header); lg: 40px mark (footer, admin sidebar). */
    size?: LogoSize;
    /** Optional line under the name, e.g. "Pembibitan Cilongok sejak 2007" or "Panel admin". */
    tagline?: string;
    /** `inverse` renders a white name for dark/photo backgrounds. */
    tone?: LogoTone;
};

const sizeClasses: Record<LogoSize, { mark: string; name: string }> = {
    md: { mark: 'size-9', name: 'text-body-lg font-semibold' },
    lg: { mark: 'size-10', name: 'text-h3' },
};

/**
 * DikaFarm mark (the original logo image from the design system, cropped to a
 * circle as in the designs) next to the "DikaFarm" name and an optional
 * tagline. The mark is decorative; the visible name is the accessible name.
 * Not a link: wrap it in a link where needed.
 */
export function Logo({
    size = 'md',
    tagline,
    tone = 'default',
    className,
    ...props
}: LogoProps) {
    return (
        <div className={cn('flex items-center gap-3', className)} {...props}>
            <img
                src={logoUrl}
                alt=""
                className={cn(
                    'shrink-0 rounded-full object-cover',
                    sizeClasses[size].mark,
                )}
            />
            <div className="flex flex-col">
                <span
                    className={cn(
                        sizeClasses[size].name,
                        tone === 'inverse' ? 'text-white' : 'text-forest',
                    )}
                >
                    DikaFarm
                </span>
                {tagline ? (
                    <span
                        className={cn(
                            'text-caption',
                            tone === 'inverse'
                                ? 'text-white'
                                : 'text-content-muted',
                        )}
                    >
                        {tagline}
                    </span>
                ) : null}
            </div>
        </div>
    );
}
