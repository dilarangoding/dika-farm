import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react';

const iconButtonClasses =
    'grid size-10 cursor-pointer place-items-center rounded-full text-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-50';

/** Move up / move down / edit / delete buttons of a gallery photo or testimonial (reordering persists through its own route, so it is disabled while a request runs). */
export function RowActions({
    subject,
    isFirst,
    isLast,
    busy,
    onMove,
    onEdit,
    onDelete,
}: {
    /** Accessible subject of the labels, e.g. `foto "Penyiraman pagi"`. */
    subject: string;
    isFirst: boolean;
    isLast: boolean;
    busy: boolean;
    onMove: (delta: -1 | 1) => void;
    onEdit: () => void;
    onDelete: () => void;
}) {
    return (
        <div className="flex flex-wrap items-center">
            <button
                type="button"
                disabled={busy || isFirst}
                onClick={() => onMove(-1)}
                aria-label={`Naikkan ${subject}`}
                className={iconButtonClasses}
            >
                <ArrowUp aria-hidden="true" className="size-5" />
            </button>
            <button
                type="button"
                disabled={busy || isLast}
                onClick={() => onMove(1)}
                aria-label={`Turunkan ${subject}`}
                className={iconButtonClasses}
            >
                <ArrowDown aria-hidden="true" className="size-5" />
            </button>
            <button
                type="button"
                onClick={onEdit}
                aria-label={`Ubah ${subject}`}
                className={iconButtonClasses}
            >
                <Pencil aria-hidden="true" className="size-5" />
            </button>
            <button
                type="button"
                onClick={onDelete}
                aria-label={`Hapus ${subject}`}
                className={`${iconButtonClasses} text-error`}
            >
                <Trash2 aria-hidden="true" className="size-5" />
            </button>
        </div>
    );
}
