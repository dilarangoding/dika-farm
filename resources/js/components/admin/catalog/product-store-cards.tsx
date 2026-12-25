import { ArrowRight } from 'lucide-react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminField } from '@/components/admin/admin-field';
import { LinkAction } from '@/components/public/link-action';
import { Input } from '@/components/ui/input';
import { stock } from '@/routes/admin/store';

const sizeFields = [
    { id: 'product-length', label: 'Panjang (cm)' },
    { id: 'product-width', label: 'Lebar (cm)' },
    { id: 'product-package-height', label: 'Tinggi (cm)' },
] as const;

/** Weight and size for shipping. Disabled until products can store them, so nothing typed gets lost. */
export function ProductShippingCard() {
    return (
        <AdminCard
            aria-labelledby="product-shipping-title"
            className="max-lg:order-3"
        >
            <h2 id="product-shipping-title" className="text-h3 text-content">
                Pengiriman
            </h2>
            <p className="mt-1 text-caption text-content-muted">
                Belum bisa diisi. Aktif setelah fitur pengiriman dibuat.
            </p>
            <AdminField
                className="mt-4 md:max-w-xs"
                id="product-weight"
                label="Berat per polybag (gram)"
                helper="Wajib supaya bibit bisa dikirim."
            >
                <Input id="product-weight" inputMode="numeric" disabled />
            </AdminField>
            <div className="mt-4 grid grid-cols-3 gap-3">
                {sizeFields.map((field) => (
                    <AdminField
                        key={field.id}
                        id={field.id}
                        label={field.label}
                    >
                        <Input id={field.id} inputMode="numeric" disabled />
                    </AdminField>
                ))}
            </div>
            <p className="mt-2 text-caption text-content-muted">
                Ukuran opsional.
            </p>
        </AdminCard>
    );
}

/** Stock is read-only here: it only changes on the Stok page or through transactions. */
export function ProductStockCard() {
    return (
        <AdminCard
            aria-labelledby="product-stock-title"
            className="max-lg:order-3"
        >
            <h2 id="product-stock-title" className="text-h3 text-content">
                Stok
            </h2>
            <p className="mt-4 flex justify-between gap-4">
                <span className="text-body text-content-muted">
                    Stok saat ini
                </span>
                <span className="text-label text-content">Belum tercatat</span>
            </p>
            <LinkAction href={stock().url} variant="link" className="mt-2 h-11">
                Atur di halaman Stok
                <ArrowRight aria-hidden="true" className="size-5" />
            </LinkAction>
        </AdminCard>
    );
}
