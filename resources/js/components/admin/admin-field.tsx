import type { ReactNode } from 'react';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

export function AdminField({
    id,
    label,
    helper,
    error,
    className,
    children,
}: {

    id?: string;
    label: string;
    helper?: ReactNode;

    error?: string;
    className?: string;
    children: ReactNode;
}) {
    return (
        <div className={className}>
            {id ? (
                <label htmlFor={id} className="text-label text-content">
                    {label}
                </label>
            ) : (
                <p className="text-label text-content">{label}</p>
            )}
            <div className="mt-2">{children}</div>
            {error ? (
                <p role="alert" className="mt-2 text-caption text-error">
                    {error}
                </p>
            ) : helper ? (
                <p className="mt-2 text-caption text-content-muted">{helper}</p>
            ) : null}
        </div>
    );
}

export function AdminToggleRow({
    id,
    title,
    description,
    checked,
    onCheckedChange,
    className,
}: {
    id: string;
    title: string;
    description?: string;
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    className?: string;
}) {
    return (
        <div
            className={cn('flex items-center justify-between gap-4', className)}
        >
            <div>
                <label htmlFor={id} className="block text-label text-content">
                    {title}
                </label>
                {description ? (
                    <p className="text-caption text-content-muted">
                        {description}
                    </p>
                ) : null}
            </div>
            <Switch
                id={id}
                checked={checked}
                onChange={(event) => onCheckedChange(event.target.checked)}
            />
        </div>
    );
}
