import type { ReactNode } from 'react';

export function FormField({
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
    /** Shown instead of the helper. Its id is `{id}-error`, for `aria-describedby`. */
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
                <p
                    id={id ? `${id}-error` : undefined}
                    role="alert"
                    className="mt-2 text-caption text-error"
                >
                    {error}
                </p>
            ) : helper ? (
                <p className="mt-2 text-caption text-content-muted">{helper}</p>
            ) : null}
        </div>
    );
}
