import { Link } from '@inertiajs/react';
import { Pencil } from 'lucide-react';

/** Edit pencil of the table rows (40 px target): a link when `href` exists, otherwise a disabled button (no edit screen is drawn for that row type). */
export function AdminEditAction({
    label,
    href,
}: {
    label: string;
    href?: string;
}) {
    const classes = 'grid size-10 place-items-center rounded-full text-content';

    return href ? (
        <Link
            href={href}
            aria-label={label}
            className={`${classes} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest`}
        >
            <Pencil aria-hidden="true" className="size-5" />
        </Link>
    ) : (
        <button
            type="button"
            disabled
            aria-label={`${label} (belum tersedia)`}
            className={`${classes} cursor-not-allowed`}
        >
            <Pencil aria-hidden="true" className="size-5" />
        </button>
    );
}
