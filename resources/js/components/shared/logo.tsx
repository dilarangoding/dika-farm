import type { ComponentProps } from 'react';
import logoUrl from '../../../images/dikafarm-logo.jpg';
import { cn } from '@/lib/utils';

export type LogoSize = 'md' | 'lg';
export type LogoTone = 'default' | 'inverse';

export type LogoProps = Omit<ComponentProps<'div'>, 'children'> & {

    size?: LogoSize;

    tagline?: string;

    tone?: LogoTone;
};

const sizeClasses: Record<LogoSize, { mark: string; name: string }> = {
    md: { mark: 'size-9', name: 'text-body-lg font-semibold' },
    lg: { mark: 'size-10', name: 'text-h3' },
};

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
