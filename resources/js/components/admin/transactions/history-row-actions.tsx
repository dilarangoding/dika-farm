import { Link } from '@inertiajs/react';
import { Eye } from 'lucide-react';
import { show } from '@/actions/App/Http/Controllers/Admin/TransactionController';
import type { TransactionRow } from '@/components/admin/transactions/transaction-types';
import { Button } from '@/components/ui/button';
import { buttonClassName } from '@/components/ui/button-styles';

/** Compact transaction actions shared by the desktop table and mobile cards. */
export function HistoryRowActions({
    transaction,
    onMarkPaid,
}: {
    transaction: TransactionRow;
    onMarkPaid: (transaction: TransactionRow) => void;
}) {
    return (
        <div
            className="flex items-center justify-end gap-2"
            onClick={(event) => event.stopPropagation()}
        >
            {transaction.outstanding > 0 ? (
                <Button
                    variant="outline"
                    className="shrink-0 px-4"
                    onClick={() => onMarkPaid(transaction)}
                    aria-haspopup="dialog"
                    aria-label={`Tandai lunas transaksi ${transaction.buyer}`}
                    title="Tandai lunas"
                >
                    Tandai lunas
                </Button>
            ) : null}
            <Link
                href={show.url(transaction.id)}
                className={buttonClassName('link', 'size-12 shrink-0 px-0')}
                aria-label={`Lihat detail transaksi ${transaction.buyer}`}
                title="Lihat detail transaksi"
            >
                <Eye aria-hidden="true" className="size-5" />
            </Link>
        </div>
    );
}
